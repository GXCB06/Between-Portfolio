import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { QuickAnswer } from "@/lib/chat/types";
import { chatHref } from "@/lib/links";
import { cn } from "@/lib/utils";

interface QuestionLinkProps {
  question: string;
  onAsk?: (question: string) => void;
  className?: string;
  children: ReactNode;
}

/** A real link, so it can be opened in a new tab; a plain click answers in place. */
export function QuestionLink({ question, onAsk, className, children }: QuestionLinkProps) {
  return (
    <a
      href={chatHref(question)}
      className={className}
      onClick={(event) => {
        if (!onAsk || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onAsk(question);
      }}
    >
      {children}
    </a>
  );
}

interface QuestionListProps {
  questions: QuickAnswer[];
  onAsk?: (question: string) => void;
  className?: string;
}

export function QuestionList({ questions, onAsk, className }: QuestionListProps) {
  return (
    <ul className={cn("divide-y divide-[#E5E5E5]", className)}>
      {questions.map(({ key, question }) => (
        <li key={key}>
          <QuestionLink
            question={question}
            onAsk={onAsk}
            className="group flex min-h-12 items-center justify-between gap-3 py-2.5 text-[15px] font-medium leading-[1.4] text-black"
          >
            <span className="group-hover:underline">{question}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[#767676] transition-transform group-hover:translate-x-0.5 group-hover:text-black"
              aria-hidden="true"
            />
          </QuestionLink>
        </li>
      ))}
    </ul>
  );
}
