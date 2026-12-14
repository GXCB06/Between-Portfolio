"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { AskBox } from "@/components/chat/ask-box";
import { CHIP, QuestionChip } from "@/components/chat/question-chip";
import { QuestionList } from "@/components/chat/question-link";
import { useTypedExamples } from "@/components/chat/use-typed-examples";
import { BackBar } from "@/components/ui/back-link";
import { AI_ANSWERS, QUESTION_KEEP_DAYS, type QuickAnswer } from "@/lib/chat/types";
import { CHAT_PATH } from "@/lib/links";
import { cn } from "@/lib/utils";

export const PROFILE_PHOTO = "/assets/myself-photo/profile-photo.jpg";
export const CHAT_NOTE = AI_ANSWERS
  ? `This is an AI version of me. It can make mistakes. Questions may be saved for up to ${QUESTION_KEEP_DAYS} days.`
  : "These answers were prepared from my portfolio. Your questions aren't sent to an AI.";

/** The entrance plays once per visit, not again on the way back from an answer. */
let hasEntered = false;

/**
 * When the static page started its entrance, if the visitor landed on this page. This
 * code then draws the page anew and has to carry the entrance on from where it is.
 */
const staticStart =
  typeof window !== "undefined" && window.location.pathname === CHAT_PATH
    ? (performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now())
    : null;

/** Kept while the visitor looks around, so Back finds the list as they left it. */
let wasMoreOpen = false;

interface StartViewProps {
  quickAnswers: QuickAnswer[];
  onAsk?: (question: string) => void;
}

export function StartView({ quickAnswers, onAsk }: StartViewProps) {
  const [isEntering] = useState(() => !onAsk || !hasEntered);
  const [alreadyPlayed] = useState(() =>
    onAsk && staticStart !== null ? Math.round(performance.now() - staticStart) : 0
  );
  const [isMoreOpen, setIsMoreOpen] = useState(() => wasMoreOpen);
  const moreRef = useRef<HTMLElement>(null);
  const moreId = useId();

  const main = quickAnswers.filter(({ label }) => label);
  const topics = [...new Set(quickAnswers.flatMap(({ topic }) => topic ?? []))];

  useEffect(() => {
    hasEntered = true;
  }, []);

  const toggleMore = () => {
    wasMoreOpen = !isMoreOpen;
    setIsMoreOpen(wasMoreOpen);
    if (!wasMoreOpen) return;
    requestAnimationFrame(() => {
      const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      moreRef.current?.scrollIntoView({
        behavior: isCalm ? "instant" : "smooth",
        block: "nearest",
      });
    });
  };

  /** Parts of the page come in one after the other. */
  const enter = (step: number, className = "chat-enter") =>
    isEntering
      ? { className, style: { animationDelay: `${step * 70 - alreadyPlayed}ms` } }
      : {};

  return (
    <div className="min-h-dvh">
      <header className="mx-auto max-w-[960px] px-5 pt-6 sm:px-8 md:pt-10">
        <BackBar />
      </header>

      <main
        id="main-content"
        className="mx-auto max-w-[720px] px-5 pb-16 pt-[clamp(16px,9dvh,112px)] sm:px-8"
      >
        <div className="flex flex-col items-center text-center">
          <div {...enter(0, "chat-hello")}>
            <Image
              src={PROFILE_PHOTO}
              alt="Chawankorn Bouraphan"
              width={96}
              height={96}
              className="chat-avatar h-20 w-20 rounded-full object-cover object-top ring-1 ring-black/10 md:h-24 md:w-24"
              priority
            />
          </div>
          <div {...enter(1)}>
            <h1 className="mt-5 text-[36px] font-bold leading-[1.1] tracking-[-0.02em] text-black md:text-[52px]">
              Hi, I&apos;m Garfield
            </h1>
            <p className="mt-3 text-[16px] leading-[1.6] text-[#494949]">
              Ask about my projects, my studies or what I&apos;m looking for.
            </p>
          </div>
        </div>

        <div {...enter(2)}>
          <ExampleAskBox onAsk={onAsk} isEntering={isEntering} />
        </div>

        <h2 className="sr-only">Common questions</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-2.5">
          {main.map((answer, index) => (
            <li key={answer.key} {...enter(3 + index, "chat-pop")}>
              <QuestionChip answer={answer} onAsk={onAsk} size="lg" />
            </li>
          ))}
          <li {...enter(3 + main.length, "chat-pop")}>
            <button
              type="button"
              aria-expanded={isMoreOpen}
              aria-controls={moreId}
              onClick={toggleMore}
              className={cn(CHIP, "h-12 w-full gap-2 rounded-[16px] px-5 text-[15px]")}
            >
              {isMoreOpen ? "Less" : "More"}
              <ChevronDown
                className={cn(
                  "h-5 w-5 transition-transform duration-200",
                  isMoreOpen && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>
          </li>
        </ul>

        <p className="mt-6 text-center text-[13px] leading-[1.5] text-[#666666]">
          {CHAT_NOTE}{" "}
          <Link href="/privacy" className="underline hover:text-black">
            Privacy
          </Link>
        </p>

        <section ref={moreRef} id={moreId} aria-label="More to ask" hidden={!isMoreOpen}>
          <div className="chat-reveal grid gap-x-8 gap-y-8 pb-4 pt-10 sm:grid-cols-2">
            {topics.map((topic) => (
              <div key={topic}>
                <h2 className="text-[13px] font-semibold text-[#666666]">{topic}</h2>
                <QuestionList
                  questions={quickAnswers.filter((answer) => answer.topic === topic)}
                  onAsk={onAsk}
                  className="mt-1"
                />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

interface ExampleAskBoxProps {
  onAsk?: (question: string) => void;
  isEntering: boolean;
}

/** Its own component, so typing the examples doesn't redraw the whole page. */
function ExampleAskBox({ onAsk, isEntering }: ExampleAskBoxProps) {
  const { placeholder, stop } = useTypedExamples(isEntering);
  return (
    <AskBox
      onAsk={onAsk}
      placeholder={placeholder}
      onFocus={stop}
      className="chat-box mt-7 w-full"
    />
  );
}
