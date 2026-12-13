import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { takeQuestion } from "@/lib/chat/limits";
import { buildKnowledge, parseCards, SHOW_CARDS_TOOL } from "@/lib/chat/prompt";
import {
  ANSWER_MAX,
  HISTORY_MAX,
  QUESTION_MAX,
  type AnswerCards,
  type ChatError,
  type ChatEvent,
} from "@/lib/chat/types";
import { getPortfoliosWithNotes } from "@/lib/portfolios";

export const maxDuration = 60;

const DEFAULT_MODEL = "claude-haiku-5-5";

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
  if (!process.env.ANTHROPIC_API_KEY) return refuse(503, "unavailable");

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
  const messages: Anthropic.MessageParam[] = [
    ...history.flatMap((turn): Anthropic.MessageParam[] => [
      { role: "user", content: turn.question },
      { role: "assistant", content: turn.answer },
    ]),
    { role: "user", content: question },
  ];

  const encoder = new TextEncoder();
  const abort = new AbortController();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        await answer(messages, knowledge, send, abort.signal);
      } catch (error) {
        if (abort.signal.aborted) return;
        console.error("Chat answer failed", error);
        send({
          type: "error",
          error: error instanceof Anthropic.RateLimitError ? "busy" : "unavailable",
        });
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

async function answer(
  messages: Anthropic.MessageParam[],
  { system, cardsByRef }: ReturnType<typeof buildKnowledge>,
  send: (event: ChatEvent) => void,
  signal: AbortSignal
) {
  const client = new Anthropic({ maxRetries: 1, timeout: 45_000 });
  let hasText = false;
  let cards: AnswerCards | null = null;

  // The cards normally come last, which ends the turn. The second round is for when the
  // model asks for them before it has written anything.
  for (let round = 0; round < 2; round++) {
    const stream = client.messages.stream(
      {
        model: process.env.CHAT_MODEL || DEFAULT_MODEL,
        // Thinking counts too, so this is well above the length of an answer.
        max_tokens: 3000,
        output_config: { effort: "low" },
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        tools: [SHOW_CARDS_TOOL],
        messages,
      },
      { signal }
    );
    stream.on("text", (text) => {
      hasText = hasText || text.trim() !== "";
      send({ type: "text", text });
    });
    const message = await stream.finalMessage();

    if (message.stop_reason === "refusal") return send({ type: "error", error: "declined" });

    const calls = message.content.filter((block) => block.type === "tool_use");
    if (calls.length > 0) cards = parseCards(calls[0].input, cardsByRef);
    if (hasText || message.stop_reason !== "tool_use") break;

    messages = [
      ...messages,
      { role: "assistant", content: message.content },
      {
        role: "user",
        content: calls.map((call) => ({
          type: "tool_result",
          tool_use_id: call.id,
          content: "Cards are shown. Now write the answer.",
        })),
      },
    ];
  }

  if (!hasText) return send({ type: "error", error: "unavailable" });
  if (cards) send({ type: "cards", cards });
  send({ type: "done" });
}
