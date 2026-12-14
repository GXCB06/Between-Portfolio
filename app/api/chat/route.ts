import { GoogleGenAI } from "@google/genai";
import { after } from "next/server";
import { z } from "zod";
import { takeQuestion } from "@/lib/chat/limits";
import { saveQuestion } from "@/lib/chat/question-log";
import { needsPaidPlan } from "@/lib/chat/regions";
import { ANSWER_SCHEMA, buildKnowledge, readAnswer, readCards } from "@/lib/chat/prompt";
import {
  AI_ANSWERS,
  ANSWER_MAX,
  HISTORY_MAX,
  QUESTION_MAX,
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
  if (!AI_ANSWERS) return refuse(503, "unavailable");

  // Other sites can't put this endpoint behind their own page.
  const origin = request.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== request.headers.get("host")) {
    return refuse(403, "unavailable");
  }

  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return refuse(400, "declined");
  if (!process.env.GEMINI_API_KEY) return refuse(503, "unavailable");
  if (needsPaidPlan(request.headers.get("x-vercel-ip-country"))) return refuse(403, "region");

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  let knowledge: ReturnType<typeof buildKnowledge>;
  try {
    const limit = await takeQuestion(visitor);
    if (limit) return refuse(429, limit);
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
  after(() => {
    console.info("Chat outcome:", outcome);
    return saveQuestion(question, outcome);
  });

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
    return OVER_LIMIT.has(error.code) ? toLimit(error.message) : "unavailable";
  }
  // The package doesn't export the class it throws for a failed request.
  const { status, body, message } = error as Record<string, unknown>;
  if (status === 429) return toLimit(`${message} ${body}`);
  const code = typeof body === "string" ? /"code":\s*"(\w+)"/.exec(body)?.[1] : undefined;
  return code && BLOCKED.has(code) ? "declined" : "unavailable";
}

/** quota_exceeded is the daily limit. The message can say so too: "20 requests per day". */
const toLimit = (details: string): ChatError =>
  /quota_exceeded|per day/i.test(details) ? "used_up" : "busy";

async function answer(
  prompt: string,
  { system, cardsByRef }: ReturnType<typeof buildKnowledge>,
  send: (event: ChatEvent) => void,
  signal: AbortSignal
): Promise<QuestionOutcome> {
  const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const stream = await client.interactions.create(
    {
      model: process.env.CHAT_MODEL || DEFAULT_MODEL,
      system_instruction: system,
      // Thinking counts too, so this is well above the length of an answer.
      generation_config: { thinking_level: "low", max_output_tokens: 3000 },
      response_format: { type: "text", mime_type: "application/json", schema: ANSWER_SCHEMA },
      input: prompt,
      // Google keeps conversations by default.
      store: false,
      stream: true,
    },
    // Trying again after a limit only keeps the visitor waiting.
    { signal, maxRetries: 1, retry_codes: ["5XX"], timeout: 45_000 }
  );

  let json = "";
  let sent = 0;
  let finished = false;
  for await (const event of stream) {
    if (event.event_type === "error") {
      throw new StreamError(event.error?.code, event.error?.message);
    } else if (event.event_type === "step.delta" && event.delta.type === "text") {
      json += event.delta.text;
      const text = readAnswer(json);
      if (text.length > sent) send({ type: "text", text: text.slice(sent) });
      sent = text.length;
    } else if (event.event_type === "interaction.completed") {
      finished = true;
    }
  }
  if (!finished) throw new StreamError("cut_off", "The stream ended early");
  if (!sent) throw new StreamError("empty", "No answer came back");

  const { cards, missingInfo } = readCards(json, cardsByRef);
  send({ type: "cards", cards });
  send({ type: "done" });
  return missingInfo ? "missing" : "answered";
}
