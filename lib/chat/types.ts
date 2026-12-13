/** A portfolio page shown under an answer; opens that page in the reader. */
export interface PageCard {
  href: string;
  image: string;
  title: string;
  book: string;
}

export interface AnswerCards {
  pages: PageCard[];
  /** What I'm looking for: hackathon team, learners, internship. */
  lookingFor: boolean;
  contact: boolean;
}

export interface QuickAnswer {
  key: string;
  label: string;
  question: string;
  text: string;
  cards: AnswerCards;
}

/** busy: over a limit. unavailable: no key, or the AI can't be reached. declined: not answered. */
export type ChatError = "busy" | "unavailable" | "declined";

/** The answer arrives as one of these per line. */
export type ChatEvent =
  | { type: "text"; text: string }
  | { type: "cards"; cards: AnswerCards }
  | { type: "error"; error: ChatError }
  | { type: "done" };

export const QUESTION_MAX = 300;
/** Earlier questions sent along, so follow-ups like "tell me more" make sense. */
export const HISTORY_MAX = 4;
export const ANSWER_MAX = 4000;
