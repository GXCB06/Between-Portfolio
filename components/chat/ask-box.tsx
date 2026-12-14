import { useState, type FormEvent, type Ref } from "react";
import { ArrowUp } from "lucide-react";
import { QUESTION_MAX } from "@/lib/chat/types";
import { CHAT_PATH } from "@/lib/links";
import { cn } from "@/lib/utils";

export const ASK_PLACEHOLDER = "Ask about my work or studies";

interface AskBoxProps {
  onAsk?: (question: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  placeholder?: string;
  onFocus?: () => void;
  className?: string;
}

/** A plain GET form, so it also works before the page's JavaScript has loaded. */
export function AskBox({
  onAsk,
  inputRef,
  placeholder = ASK_PLACEHOLDER,
  onFocus,
  className,
}: AskBoxProps) {
  const [sentCount, setSentCount] = useState(0);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    if (!onAsk) return;
    event.preventDefault();
    const form = event.currentTarget;
    const question = String(new FormData(form).get("q")).trim();
    if (!question) return;
    form.reset();
    setSentCount((count) => count + 1);
    onAsk(question);
  };

  return (
    <form action={CHAT_PATH} onSubmit={submit} className={cn("relative", className)}>
      <input
        ref={inputRef}
        name="q"
        required
        maxLength={QUESTION_MAX}
        autoComplete="off"
        enterKeyHint="send"
        aria-label="Your question"
        placeholder={placeholder}
        onFocus={onFocus}
        className="h-14 w-full rounded-full border border-[#D1D1D1] bg-white pl-6 pr-16 text-[16px] text-black shadow-[0_4px_20px_rgba(0,0,0,0.06)] placeholder:text-[#767676] focus:border-black focus:outline-none! focus:ring-1 focus:ring-black"
      />
      <button
        type="submit"
        aria-label="Send"
        className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-black text-white transition-transform hover:scale-105 active:scale-95"
      >
        <ArrowUp
          key={sentCount}
          className={cn("h-5 w-5", sentCount > 0 && "chat-send")}
          aria-hidden="true"
        />
      </button>
    </form>
  );
}
