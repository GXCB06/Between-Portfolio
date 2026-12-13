import { useCallback, useEffect, useState } from "react";
import {
  ANSWER_MAX,
  HISTORY_MAX,
  type AnswerCards,
  type ChatError,
  type ChatEvent,
  type QuickAnswer,
} from "@/lib/chat/types";

export interface Answer {
  question: string;
  text: string;
  cards: AnswerCards | null;
  status: "writing" | "done" | ChatError;
}

/**
 * Finished answers in the order they were asked. Kept outside React so that opening a
 * portfolio page and coming back doesn't ask the AI again.
 */
const finished = new Map<string, Answer>();

const normalize = (question: string) => question.trim().toLowerCase();

/** Answers `question`: from the prepared answers, from earlier in this visit, or with AI. */
export function useAnswer(question: string, quickAnswers: QuickAnswer[]) {
  const [live, setLive] = useState<Answer | null>(null);
  const [attempt, setAttempt] = useState(0);

  const quick = quickAnswers.find((item) => normalize(item.question) === normalize(question));
  const ready: Answer | undefined = quick
    ? { question, text: quick.text, cards: quick.cards, status: "done" }
    : finished.get(question);
  const quickText = quick?.text;

  useEffect(() => {
    if (!question) return;
    if (quickText) {
      // Remembered too, so a follow-up like "tell me more" has something to refer to.
      finished.delete(question);
      finished.set(question, { question, text: quickText, cards: null, status: "done" });
      return;
    }
    if (finished.has(question)) return;

    const abort = new AbortController();
    const answer: Answer = { question, text: "", cards: null, status: "writing" };
    const show = () => {
      if (!abort.signal.aborted) setLive({ ...answer });
    };
    show();

    streamAnswer(question, abort.signal, (event) => {
      if (event.type === "text") answer.text += event.text;
      else if (event.type === "cards") answer.cards = event.cards;
      else answer.status = event.type === "done" ? "done" : event.error;
      show();
    })
      .catch(() => {})
      .finally(() => {
        if (abort.signal.aborted) return;
        if (answer.status === "writing") answer.status = "unavailable";
        if (answer.status === "done") finished.set(question, answer);
        show();
      });

    return () => abort.abort();
  }, [question, quickText, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  const waiting: Answer = { question, text: "", cards: null, status: "writing" };
  return { answer: ready ?? (live?.question === question ? live : waiting), retry };
}

async function streamAnswer(
  question: string,
  signal: AbortSignal,
  onEvent: (event: ChatEvent) => void
) {
  const history = [...finished.values()].slice(-HISTORY_MAX).map((turn) => ({
    question: turn.question,
    answer: turn.text.slice(0, ANSWER_MAX),
  }));
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history }),
    signal,
  });
  if (!response.ok || !response.body) {
    const body: { error?: ChatError } = await response.json();
    return onEvent({ type: "error", error: body.error ?? "unavailable" });
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    const lines = (rest + value).split("\n");
    rest = lines.pop() ?? "";
    for (const line of lines) onEvent(JSON.parse(line) as ChatEvent);
  }
}
