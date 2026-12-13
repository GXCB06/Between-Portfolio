import type { ReactNode } from "react";
import { chatHref } from "@/lib/links";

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
