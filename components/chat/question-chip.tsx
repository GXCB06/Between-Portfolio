import {
  BriefcaseBusiness,
  Compass,
  Layers,
  MessageCircle,
  Route,
  Smile,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { QuestionLink } from "@/components/chat/question-link";
import type { QuickAnswer } from "@/lib/chat/types";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  about: Smile,
  projects: BriefcaseBusiness,
  skills: Layers,
  journey: Route,
  awards: Trophy,
  "looking-for": Compass,
  contact: MessageCircle,
};

/** Shared look of the small buttons that say what can be asked. */
export const CHIP =
  "group inline-flex items-center justify-center border border-[#E0E0E0] bg-white font-medium text-black transition duration-200 hover:border-[#BDBDBD] hover:bg-[#F7F7F7] active:scale-95";
export const CHIP_ICON =
  "shrink-0 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110";

interface QuestionChipProps {
  answer: QuickAnswer;
  onAsk?: (question: string) => void;
  size?: "sm" | "lg";
}

export function QuestionChip({ answer, onAsk, size = "sm" }: QuestionChipProps) {
  const Icon = ICONS[answer.key] ?? MessageCircle;
  const isLarge = size === "lg";

  return (
    <QuestionLink
      question={answer.question}
      onAsk={onAsk}
      className={cn(
        CHIP,
        isLarge
          ? "h-12 w-full gap-2.5 rounded-[16px] px-5 text-[15px]"
          : "h-10 gap-1.5 rounded-full px-3.5 text-[13px] sm:px-2.5"
      )}
    >
      <Icon className={cn(CHIP_ICON, isLarge ? "h-5 w-5" : "h-4 w-4")} aria-hidden="true" />
      {answer.label}
    </QuestionLink>
  );
}
