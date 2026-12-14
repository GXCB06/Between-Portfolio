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

/** Questions whose answer has played, so Back shows it at once. */
const played = new Set<string>();

/** Prepared answers think this long first, then write themselves out. */
const THINKING_MS = 1000;
const WRITING_MS_PER_WORD = 22;

const normalize = (question: string) => question.trim().toLowerCase();

/** Makes the next answer to `question` think and write again, for when it is asked anew. */
export function playAgain(question: string) {
  played.delete(question);
}

/** Answers `question`: from the prepared answers, from earlier in this visit, or with AI. */
export function useAnswer(question: string, quickAnswers: QuickAnswer[]) {
  const [live, setLive] = useState<Answer | null>(null);
  const [attempt, setAttempt] = useState(0);

  const quick = quickAnswers.find((item) => normalize(item.question) === normalize(question));
  const ready = quick ? toAnswer(question, quick) : finished.get(question);

  useEffect(() => {
    if (!question) return;
    if (quick) {
      // Remembered too, so a follow-up like "tell me more" has something to refer to.
      finished.delete(question);
      finished.set(question, toAnswer(question, quick));
    }
    if (played.has(question)) return;

    const abort = new AbortController();
    const answer: Answer = { question, text: "", cards: null, status: "writing" };
    const show = () => {
      if (!abort.signal.aborted) setLive({ ...answer });
    };
    show();

    const known = finished.get(question);
    if (known) {
      playAnswer(known, abort.signal, (text) => {
        answer.text = text;
        show();
      }).then(() => {
        if (abort.signal.aborted) return;
        played.add(question);
        setLive(known);
      });
      return () => abort.abort();
    }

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
        if (answer.status === "done") {
          finished.set(question, answer);
          played.add(question);
        }
        show();
      });

    return () => abort.abort();
  }, [question, quick, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  const waiting: Answer = { question, text: "", cards: null, status: "writing" };
  return { answer: live ?? (played.has(question) ? ready : undefined) ?? waiting, retry };
}

function toAnswer(question: string, { text, cards }: QuickAnswer): Answer {
  return { question, text, cards, status: "done" };
}

/** Thinks for a moment, then hands over the text a few words at a time. */
async function playAnswer(
  { text }: Answer,
  signal: AbortSignal,
  onText: (text: string) => void
) {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  await wait(THINKING_MS);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const words = text.match(/\s*\S+/g) ?? [];
  const start = performance.now();
  for (let shown = 0; shown < words.length && !signal.aborted; ) {
    // By the clock, so a slow device or a background tab doesn't make it drag on.
    shown = Math.ceil((performance.now() - start) / WRITING_MS_PER_WORD) + 1;
    onText(words.slice(0, shown).join(""));
    await wait(WRITING_MS_PER_WORD);
  }
}

const SUGGESTIONS_MAX = 3;
const USUAL_SUGGESTIONS = ["projects", "work-with-me", "looking-for", "journey"];

/** Prepared questions to ask next, leaving out what this visitor has already asked. */
export function suggestQuestions(answer: Answer, quickAnswers: QuickAnswer[]): QuickAnswer[] {
  const isAnswered = ({ question }: QuickAnswer) =>
    normalize(question) === normalize(answer.question) || finished.has(question);

  const quick = quickAnswers.find(
    ({ question }) => normalize(question) === normalize(answer.question)
  );
  const shown = new Set(answer.cards?.pages.map((page) => page.href));
  // The most specific questions come last in the list, so they are looked at first.
  const aboutSamePages = quickAnswers
    .filter(({ cards }) => cards.pages.some((page) => shown.has(page.href)))
    .map(({ key }) => key)
    .reverse();

  const keys = new Set([
    ...(quick?.next ?? aboutSamePages),
    ...USUAL_SUGGESTIONS,
    ...quickAnswers.map(({ key }) => key),
  ]);
  return [...keys]
    .flatMap((key) => quickAnswers.find((item) => item.key === key) ?? [])
    .filter((item) => !isAnswered(item))
    .slice(0, SUGGESTIONS_MAX);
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
