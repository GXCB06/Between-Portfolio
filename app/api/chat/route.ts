import { GoogleGenAI, type Interactions } from "@google/genai";
import { after } from "next/server";
import { z } from "zod";
import { takeQuestion } from "@/lib/chat/limits";
import { saveQuestion } from "@/lib/chat/question-log";
import { buildKnowledge, parseCards, SHOW_CARDS_TOOL } from "@/lib/chat/prompt";
import {
  ANSWER_MAX,
  HISTORY_MAX,
  QUESTION_MAX,
  type AnswerCards,
  type ChatError,
  type ChatEvent,
  type QuestionOutcome,
} from "@/lib/chat/types";
import { getPortfoliosWithNotes } from "@/lib/portfolios";

export const maxDuration = 60;

const DEFAULT_MODEL = "gemini-4-hydrogen";

/** Google's codes for a question or answer its filters stopped. */
const BLOCKED = new Set([
  "safety",
  "jailbreak",
  "prohibited_content",
  "blocklist",
  "recitation",
  "spii",
  "language",
  "content_blocked",
]);
const OVER_LIMIT = new Set(["rate_limit_exceeded", "quota_exceeded", "too_many_requests"]);

const requestSchema = z.object({
  question: z.string().trim().min(1).max(QUESTION_MAX),
  history: z
    .array(
      z.object({
        question: z.string().min(1).max(QUESTION_MAX),
        answer: z.string().min(1).max(ANSWER_MAX),
      })
    )
    .max(HISTORY_MAX),
});

const refuse = (status: number, error: ChatError) => Response.json({ error }, { status });

export async function POST(request: Request) {
  // Other sites can't put this endpoint behind their own page.
  const origin = request.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== request.headers.get("host")) {
    return refuse(403, "unavailable");
  }

  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return refuse(400, "declined");
  if (!process.env.GEMINI_API_KEY) return refuse(503, "unavailable");

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  let knowledge: ReturnType<typeof buildKnowledge>;
  try {
    if (!(await takeQuestion(visitor))) return refuse(429, "busy");
    knowledge = buildKnowledge(await getPortfoliosWithNotes());
  } catch (error) {
    console.error("Chat could not start", error);
    return refuse(503, "unavailable");
  }

  const { question, history } = body.data;
  const earlier = history.map((turn) => `Visitor: ${turn.question}\nYou: ${turn.answer}`);
  // Earlier turns come from the browser, so they go in as the visitor's text, not as the
  // model's own words.
  const prompt = earlier.length
    ? `Earlier in this chat:\n${earlier.join("\n")}\n\nThe visitor's new question:\n${question}`
    : question;

  let outcome: QuestionOutcome = "unfinished";
  // Runs once the answer has been sent, or the visitor has left.
  after(() => saveQuestion(question, outcome));

  const encoder = new TextEncoder();
  const abort = new AbortController();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        outcome = await answer(prompt, knowledge, send, abort.signal);
      } catch (error) {
        if (abort.signal.aborted) return;
        console.error("Chat answer failed:", error instanceof Error ? error.message : error);
        const reason = toChatError(error);
        if (reason === "declined") outcome = "declined";
        send({ type: "error", error: reason });
      }
      controller.close();
    },
    // The visitor left: stop paying for an answer nobody will read.
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

/** An error sent inside the stream, after the answer has started. */
class StreamError extends Error {
  constructor(readonly code = "unknown", message = "") {
    super(`${code}: ${message}`);
  }
}

function toChatError(error: unknown): ChatError {
  if (error instanceof StreamError) {
    if (BLOCKED.has(error.code)) return "declined";
    return OVER_LIMIT.has(error.code) ? "busy" : "unavailable";
  }
  // The package doesn't export the class it throws for a failed request.
  const { status, body } = error as { status?: unknown; body?: unknown };
  if (status === 429) return "busy";
  const code = typeof body === "string" ? /"code":\s*"(\w+)"/.exec(body)?.[1] : undefined;
  return code && BLOCKED.has(code) ? "declined" : "unavailable";
}

async function answer(
  prompt: string,
  { system, cardsByRef }: ReturnType<typeof buildKnowledge>,
  send: (event: ChatEvent) => void,
  signal: AbortSignal
): Promise<QuestionOutcome> {
  const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const input: Interactions.Step[] = [
    { type: "user_input", content: [{ type: "text", text: prompt }] },
  ];
  let hasText = false;
  let cards: AnswerCards | null = null;
  let missingInfo = false;

  // The cards normally come last, which ends the turn. The second round is for when the
  // model asks for them before it has written anything.
  for (let round = 0; round < 2; round++) {
    const stream = await client.interactions.create(
      {
        model: process.env.CHAT_MODEL || DEFAULT_MODEL,
        system_instruction: system,
        // Thinking counts too, so this is well above the length of an answer.
        generation_config: { thinking_level: "low", max_output_tokens: 3000 },
        tools: [SHOW_CARDS_TOOL],
        input,
        // Google keeps conversations by default.
        store: false,
        stream: true,
      },
      { signal, maxRetries: 1, timeout: 45_000 }
    );
    const steps = await readSteps(stream, (text) => {
      hasText = hasText || text.trim() !== "";
      send({ type: "text", text });
    });

    const calls = steps.filter((step) => step.type === "function_call");
    if (calls.length > 0) {
      ({ cards, missingInfo } = parseCards(calls[0].arguments, cardsByRef));
    }
    if (hasText || calls.length === 0) break;

    input.push(
      ...steps,
      ...calls.map((call): Interactions.FunctionResultStep => ({
        type: "function_result",
        name: call.name,
        call_id: call.id,
        result: [{ type: "text", text: "Cards are shown. Now write the answer." }],
      }))
    );
  }

  if (!hasText) {
    send({ type: "error", error: "unavailable" });
    return "unfinished";
  }
  if (cards) send({ type: "cards", cards });
  send({ type: "done" });
  return missingInfo ? "missing" : "answered";
}

/** Passes the text on as it arrives and returns the finished steps, ready to send back. */
async function readSteps(
  stream: AsyncIterable<Interactions.InteractionSSEEvent>,
  onText: (text: string) => void
): Promise<Interactions.Step[]> {
  const steps: Interactions.Step[] = [];
  const callArguments: string[] = [];
  let finished = false;

  for await (const event of stream) {
    if (event.event_type === "error") {
      throw new StreamError(event.error?.code, event.error?.message);
    } else if (event.event_type === "step.start") {
      steps[event.index] = event.step;
    } else if (event.event_type === "step.delta") {
      const { delta, index } = event;
      const step = steps[index];
      if (delta.type === "text") {
        onText(delta.text);
      } else if (delta.type === "thought_signature" && step?.type === "thought") {
        step.signature = (step.signature ?? "") + (delta.signature ?? "");
      } else if (delta.type === "arguments_delta") {
        callArguments[index] = (callArguments[index] ?? "") + (delta.arguments ?? "");
      }
    } else if (event.event_type === "interaction.completed") {
      finished = true;
    }
  }
  if (!finished) throw new StreamError("cut_off", "The stream ended early");

  callArguments.forEach((json, index) => {
    const step = steps[index];
    if (step?.type === "function_call") step.arguments = parseArguments(json);
  });
  return steps.filter(Boolean);
}

/** A broken tool call only costs the cards, not the answer. */
function parseArguments(json: string): Record<string, unknown> {
  try {
    return JSON.parse(json);
  } catch {
    return {};
  }
}
