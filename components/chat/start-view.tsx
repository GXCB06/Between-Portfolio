"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { AskBox } from "@/components/chat/ask-box";
import { QuestionLink } from "@/components/chat/question-link";
import { QUESTION_KEEP_DAYS, type QuickAnswer } from "@/lib/chat/types";
import { OPPORTUNITIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const PROFILE_PHOTO = "/assets/myself-photo/profile-photo.jpg";
export const AI_NOTE = `This is an AI version of me. It can make mistakes. Questions may be saved for up to ${QUESTION_KEEP_DAYS} days.`;

const ORDER = ["projects", "about", "journey", "skills", "awards", "looking-for", "contact"];
const WIDE = "projects";
const FAN = ["left-[8%] -rotate-6", "left-[36%] z-10 -translate-y-3", "left-[64%] rotate-6"];

interface StartViewProps {
  quickAnswers: QuickAnswer[];
  onAsk?: (question: string) => void;
}

export function StartView({ quickAnswers, onAsk }: StartViewProps) {
  const cards = ORDER.flatMap((key) => quickAnswers.find((answer) => answer.key === key) ?? []);

  return (
    <main
      id="main-content"
      className="mx-auto min-h-dvh max-w-[960px] px-5 pb-16 pt-6 sm:px-8 md:pt-10"
    >
      <Link
        href="/"
        className="-ml-2 inline-flex h-11 items-center gap-2 rounded-full px-2 text-[14px] font-semibold text-black hover:opacity-70"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Home
      </Link>

      <div className="mx-auto mt-6 flex max-w-[600px] flex-col items-center text-center">
        <Image
          src={PROFILE_PHOTO}
          alt="Chawankorn Bouraphan"
          width={96}
          height={96}
          className="h-24 w-24 rounded-full object-cover object-top ring-1 ring-black/10"
          priority
        />
        <h1 className="mt-5 text-[36px] font-bold leading-[1.1] tracking-[-0.02em] text-black md:text-[56px]">
          Hi, I&apos;m Garfield
        </h1>
        <p className="mt-3 text-[16px] leading-[1.6] text-[#494949]">
          Ask about my projects, my studies or what I&apos;m looking for.
        </p>
        <AskBox onAsk={onAsk} className="mt-7 w-full" />
        <p className="mt-3 text-[13px] text-[#666666]">
          {AI_NOTE}{" "}
          <Link href="/privacy" className="underline hover:text-black">
            Privacy
          </Link>
        </p>
      </div>

      <h2 className="sr-only">Common questions</h2>
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {cards.map((answer) => (
          <li key={answer.key} className={cn(answer.key === WIDE && "col-span-2")}>
            <QuestionLink
              question={answer.question}
              onAsk={onAsk}
              className="group relative flex h-[190px] flex-col overflow-hidden rounded-[20px] bg-[#F5F5F5] p-4 transition-colors hover:bg-[#EDEDED] sm:p-5"
            >
              <span className="text-[16px] font-bold text-black">{answer.label}</span>
              <span className="mt-1 text-[13px] leading-[1.4] text-[#575757]">
                {answer.question}
              </span>
              <CardArt answer={answer} />
            </QuestionLink>
          </li>
        ))}
      </ul>
    </main>
  );
}

const PAGE =
  "absolute aspect-[1414/2000] overflow-hidden rounded-[6px] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.14)] transition-transform duration-300";

function CardArt({ answer: { key, cards } }: { answer: QuickAnswer }) {
  if (cards.lookingFor) {
    return (
      <span className="mt-auto flex flex-col items-start gap-1.5">
        {OPPORTUNITIES.map(({ id, title, tagBg, tagText }) => (
          <span
            key={id}
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none"
            style={{ backgroundColor: tagBg, color: tagText }}
          >
            {title}
          </span>
        ))}
      </span>
    );
  }

  if (cards.pages.length === 0) {
    return (
      <span className="mt-auto flex h-11 w-11 items-center justify-center self-end rounded-full bg-black text-white transition-transform duration-300 group-hover:scale-105">
        <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
      </span>
    );
  }

  if (key === WIDE) {
    return (
      <span className="absolute inset-x-0 bottom-0 h-[92px]" aria-hidden="true">
        {cards.pages.slice(0, FAN.length).map((page, index) => (
          <span key={page.href} className={cn(PAGE, "top-0 w-[28%]", FAN[index])}>
            <Image src={page.image} alt="" fill sizes="130px" className="object-cover" />
          </span>
        ))}
      </span>
    );
  }

  return (
    <span
      className={cn(PAGE, "right-4 top-[98px] w-[54%] rotate-3 group-hover:-translate-y-1.5")}
      aria-hidden="true"
    >
      <Image src={cards.pages[0].image} alt="" fill sizes="130px" className="object-cover" />
    </span>
  );
}
