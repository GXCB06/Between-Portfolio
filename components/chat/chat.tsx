"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AnswerCards, ContactButton } from "@/components/chat/answer-cards";
import { AskBox } from "@/components/chat/ask-box";
import { QuestionLink } from "@/components/chat/question-link";
import { AI_NOTE, PROFILE_PHOTO, StartView } from "@/components/chat/start-view";
import { useAnswer } from "@/components/chat/use-answer";
import { Button } from "@/components/ui/button";
import { QUESTION_MAX, type ChatError, type QuickAnswer } from "@/lib/chat/types";
import { CHAT_PATH } from "@/lib/links";

const ERRORS: Record<ChatError, string> = {
  busy: "That's a lot of questions at once. Please try again in a few minutes.",
  unavailable:
    "I can't answer new questions right now. The ones below still work, or you can message me.",
  declined: "I can't answer that one. Try asking about my work or studies.",
};

/** Shows one question at a time. Each has its own address, so Back goes to the one before. */
export function Chat({ quickAnswers }: { quickAnswers: QuickAnswer[] }) {
  const question = (useSearchParams().get("q") ?? "").trim().slice(0, QUESTION_MAX);
  const nextFocus = useRef<"input" | "question" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const ask = (next: string, focus: "input" | "question") => {
    nextFocus.current = focus;
    window.history.pushState(null, "", `${CHAT_PATH}?${new URLSearchParams({ q: next })}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  useEffect(() => {
    // Touch screens skip the input: focusing it would cover the answer with the keyboard.
    const canType = window.matchMedia("(pointer: fine)").matches;
    if (nextFocus.current === "input" && canType) inputRef.current?.focus();
    else if (nextFocus.current) headingRef.current?.focus({ preventScroll: true });
    nextFocus.current = null;
  }, [question]);

  if (!question) {
    return <StartView quickAnswers={quickAnswers} onAsk={(next) => ask(next, "input")} />;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-[720px] px-5 pt-6 sm:px-8 md:pt-10">
        <Link
          href={CHAT_PATH}
          className="-ml-2 inline-flex h-11 items-center gap-2 rounded-full px-2 text-[14px] font-semibold text-black hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All questions
        </Link>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-[720px] flex-1 px-5 pb-10 pt-4 sm:px-8">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="ml-auto w-fit max-w-[85%] rounded-[22px] rounded-br-[6px] bg-black px-5 py-3 text-[16px] font-medium leading-[1.45] text-white outline-none [overflow-wrap:anywhere]"
        >
          {question}
        </h1>
        <AnswerView question={question} quickAnswers={quickAnswers} />
      </main>

      <div className="sticky bottom-0 z-10 bg-white before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-gradient-to-t before:from-white before:to-transparent pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto w-full max-w-[720px]">
          <ul
            aria-label="Common questions"
            className="flex gap-1.5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:px-8"
          >
            {quickAnswers.map((answer) => (
              <li key={answer.key} className="shrink-0">
                <QuestionLink
                  question={answer.question}
                  onAsk={(next) => ask(next, "question")}
                  className="inline-flex h-10 items-center rounded-full border border-[#D1D1D1] px-3.5 text-[13px] font-semibold text-black hover:bg-[#F5F5F5]"
                >
                  {answer.label}
                </QuestionLink>
              </li>
            ))}
          </ul>
          <div className="px-5 sm:px-8">
            <AskBox inputRef={inputRef} onAsk={(next) => ask(next, "input")} />
            <p className="mt-2 text-center text-[12px] text-[#666666]">{AI_NOTE}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnswerView({ question, quickAnswers }: { question: string; quickAnswers: QuickAnswer[] }) {
  const { answer, retry } = useAnswer(question, quickAnswers);
  const { text, cards, status } = answer;
  const isWriting = status === "writing";

  return (
    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:gap-5">
      <Image
        src={PROFILE_PHOTO}
        alt=""
        width={48}
        height={48}
        className="h-12 w-12 shrink-0 rounded-full object-cover object-top ring-1 ring-black/10"
      />
      <div className="min-w-0 flex-1">
        <div aria-live="polite" aria-busy={isWriting} className="sm:pt-2.5">
          {text && (
            <p className="whitespace-pre-line text-[17px] leading-[1.65] text-black [overflow-wrap:anywhere]">
              {text}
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
            {status !== "declined" && (
              <Button type="button" variant="secondary" size="lg" onClick={retry}>
                Try again
              </Button>
            )}
            <ContactButton />
          </div>
        )}
        {cards && <AnswerCards {...cards} />}
      </div>
    </div>
  );
}

function ThinkingDots() {
  return (
    <p className="flex h-7 items-center gap-1.5">
      <span className="sr-only">Writing an answer</span>
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          aria-hidden="true"
          className="h-2 w-2 animate-bounce rounded-full bg-[#767676]"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </p>
  );
}
