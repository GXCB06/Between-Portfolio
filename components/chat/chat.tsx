"use client";

import { Fragment, useEffect, useRef } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AnswerCards, ContactButton } from "@/components/chat/answer-cards";
import { AskBox } from "@/components/chat/ask-box";
import { QuestionChip } from "@/components/chat/question-chip";
import { QuestionList } from "@/components/chat/question-link";
import { CHAT_NOTE, PROFILE_PHOTO, StartView } from "@/components/chat/start-view";
import { playAgain, suggestQuestions, useAnswer } from "@/components/chat/use-answer";
import { BackBar } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { QUESTION_MAX, type ChatError, type QuickAnswer } from "@/lib/chat/types";
import { CHAT_PATH, chatHref } from "@/lib/links";
import { cn } from "@/lib/utils";

/** Asking the same thing again now can help. */
const CAN_RETRY = new Set<string>(["busy", "unavailable"] satisfies ChatError[]);

const ERRORS: Record<ChatError | "no_match", string> = {
  no_match:
    "I don't have an answer ready for that one. Try a question below, or message me and I'll answer myself.",
  busy: "That's a lot of questions at once. Please try again in a few minutes.",
  used_up:
    "This chat has reached its limit for today. The questions below still work, or you can message me.",
  region:
    "I can't take typed questions from your country, because of the rules of the AI service I use. The questions below still work, or you can message me.",
  unavailable:
    "I can't answer new questions right now. The ones below still work, or you can message me.",
  declined: "I can't answer that one. Try asking about my work or studies.",
};

/** Shows one question at a time. Each has its own address, so Back goes to the one before. */
export function Chat({ quickAnswers }: { quickAnswers: QuickAnswer[] }) {
  const question = (useSearchParams().get("q") ?? "").trim().slice(0, QUESTION_MAX);
  const nextFocus = useRef<"input" | "question" | null>(null);
  /** Tells the running view transition that the new question is on the page. */
  const onShown = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const ask = (next: string, focus: "input" | "question") => {
    const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });
    if (next === question) return toTop();
    nextFocus.current = focus;
    playAgain(next);
    const open = () => {
      // Scrolling comes second: the browser keeps the position of the page that is left.
      window.history.pushState(null, "", chatHref(next));
      toTop();
    };

    // The first question moves the photo and the input to their new places, like ChatGPT.
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (question || isCalm || !document.startViewTransition) return open();
    document.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          onShown.current = resolve;
          open();
        })
    );
  };

  useEffect(() => {
    // Touch screens skip the input: focusing it would cover the answer with the keyboard.
    const canType = window.matchMedia("(pointer: fine)").matches;
    if (nextFocus.current === "input" && canType) inputRef.current?.focus();
    else if (nextFocus.current) headingRef.current?.focus({ preventScroll: true });
    nextFocus.current = null;
    onShown.current?.();
    onShown.current = null;
  }, [question]);

  if (!question) {
    return <StartView quickAnswers={quickAnswers} onAsk={(next) => ask(next, "input")} />;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto w-full max-w-[720px] px-5 pt-6 sm:px-8 md:pt-10">
        <BackBar up={{ href: CHAT_PATH, label: "All questions" }} />
      </header>

      <main id="main-content" className="mx-auto w-full max-w-[720px] flex-1 px-5 pb-10 pt-4 sm:px-8">
        {/* One key for both: as siblings with the same key, old questions stayed on the page. */}
        <Fragment key={question}>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="chat-bubble ml-auto w-fit max-w-[85%] rounded-[22px] rounded-br-[6px] bg-black px-5 py-3 text-[16px] font-medium leading-[1.45] text-white outline-none! [overflow-wrap:anywhere]"
          >
            {question}
          </h1>
          <AnswerView
            question={question}
            quickAnswers={quickAnswers}
            onAsk={(next) => ask(next, "question")}
          />
        </Fragment>
      </main>

      <div className="sticky bottom-0 z-10 bg-white before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-white before:to-transparent pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto w-full max-w-[720px]">
          <ul
            aria-label="Common questions"
            className="flex gap-1.5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:px-8 lg:-mx-12 lg:justify-center"
          >
            {quickAnswers.filter(({ label }) => label).map((answer) => (
              <li key={answer.key} className="shrink-0">
                <QuestionChip answer={answer} onAsk={(next) => ask(next, "question")} />
              </li>
            ))}
          </ul>
          <div className="px-5 sm:px-8">
            <AskBox
              inputRef={inputRef}
              onAsk={(next) => ask(next, "input")}
              className="chat-box"
            />
            <p className="mt-2 text-center text-[12px] text-[#666666]">{CHAT_NOTE}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AnswerViewProps {
  question: string;
  quickAnswers: QuickAnswer[];
  onAsk: (question: string) => void;
}

function AnswerView({ question, quickAnswers, onAsk }: AnswerViewProps) {
  const { answer, retry } = useAnswer(question, quickAnswers);
  const { text, cards, status, closest } = answer;
  const isWriting = status === "writing";
  const suggestions = isWriting ? [] : suggestQuestions(answer, quickAnswers);

  return (
    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:gap-5">
      <Image
        src={PROFILE_PHOTO}
        alt=""
        width={48}
        height={48}
        className={cn(
          "chat-avatar h-12 w-12 shrink-0 rounded-full object-cover object-top ring-1 ring-black/10",
          isWriting && !text && "chat-avatar-thinking"
        )}
      />
      <div className="min-w-0 flex-1">
        <div aria-live="polite" aria-busy={isWriting} className="sm:pt-2.5">
          {closest && (
            <p className="mb-2 text-[13px] leading-[1.5] text-[#666666]">
              The closest answer I have: “{closest.question}”
            </p>
          )}
          {text && (
            <p className="whitespace-pre-line text-[17px] leading-[1.65] text-black [overflow-wrap:anywhere]">
              <FadingWords text={text} />
            </p>
          )}
          {isWriting && !text && <ThinkingDots />}
          {!isWriting && status !== "done" && (
            <p className="mt-3 text-[16px] leading-[1.6] text-[#494949] first:mt-0">
              {text ? "Sorry, my answer stopped halfway." : ERRORS[status]}
            </p>
          )}
        </div>

        {!isWriting && status !== "done" && (
          <div className="mt-5 flex flex-wrap gap-3">
            {CAN_RETRY.has(status) && (
              <Button type="button" variant="secondary" size="lg" onClick={retry}>
                Try again
              </Button>
            )}
            <ContactButton />
          </div>
        )}
        {cards && <AnswerCards {...cards} />}
        {suggestions.length > 0 && (
          <section className="chat-reveal mt-10">
            <h2 className="text-[13px] font-semibold text-[#666666]">You could also ask</h2>
            <QuestionList questions={suggestions} onAsk={onAsk} className="chat-stagger mt-1" />
          </section>
        )}
      </div>
    </div>
  );
}

/** Each word fades in as it is written. Words keep their place, so only new ones move. */
function FadingWords({ text }: { text: string }) {
  return text.split(/(\s+)/).map((part, index) =>
    part.trim() ? (
      <span key={index} className="chat-word">
        {part}
      </span>
    ) : (
      part
    )
  );
}

function ThinkingDots() {
  return (
    <p className="flex h-7 items-center gap-1.5">
      <span className="sr-only">Writing an answer</span>
      {[0, 200, 400].map((delay) => (
        <span
          key={delay}
          aria-hidden="true"
          className="chat-thinking h-2 w-2 rounded-full bg-black"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </p>
  );
}
