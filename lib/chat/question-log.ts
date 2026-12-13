import "server-only";
import type { QuestionOutcome } from "@/lib/chat/types";
import { hasDatabase } from "@/lib/studio/db";
import { addQuestion } from "@/lib/studio/store";

/** Hides contact details and ID numbers a visitor may have typed. Years and scores stay. */
export function maskPersonal(text: string): string {
  return text
    .replace(/[^\s@]+@[^\s@]+/g, "[email]")
    .replace(/\+?\p{Nd}(?:[\s().-]*\p{Nd}){8,}/gu, "[number]");
}

/** Keeps the question for the owner to read in Studio. Never who asked, or the answer. */
export async function saveQuestion(question: string, outcome: QuestionOutcome): Promise<void> {
  if (!hasDatabase()) return;
  try {
    await addQuestion(maskPersonal(question), outcome);
  } catch (error) {
    console.error("Could not save the question", error);
  }
}
