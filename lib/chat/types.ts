/**
 * Whether typed questions go to Gemini. Off, because Google doesn't allow Gemini on sites
 * that people under 18 are likely to visit, and this one speaks to high school students.
 * While it is off, a typed question gets the closest prepared answer, found in the browser.
 * https://ai.google.dev/gemini-api/terms
 */
export const AI_ANSWERS: boolean = false;

/** A portfolio page shown under an answer; opens that page in the reader. */
export interface PageCard {
  href: string;
  image: string;
  title: string;
  book: string;
}

export interface AnswerCards {
  pages: PageCard[];
  /** The logos of my tools and languages. */
  skills: boolean;
  /** What I'm looking for: hackathon team, learners, internship. */
  lookingFor: boolean;
  contact: boolean;
}

export interface QuickAnswer {
  key: string;
  /** Short name on the big cards and the row above the input. */
  label?: string;
  /** Heading it is listed under in "More to ask". */
  topic?: string;
  question: string;
  text: string;
  /** Keys of the questions to suggest after this answer. */
  next: string[];
  cards: AnswerCards;
}

/**
 * busy: too many questions in a short time. used_up: no questions left today.
 * region: the AI can't be used in the visitor's country. unavailable: no key, or the AI
 * can't be reached. declined: not answered.
 */
export type ChatError = "busy" | "used_up" | "region" | "unavailable" | "declined";

/** The answer arrives as one of these per line. */
export type ChatEvent =
  | { type: "text"; text: string }
  | { type: "cards"; cards: AnswerCards }
  | { type: "error"; error: ChatError }
  | { type: "done" };

/**
 * How a question went, for the owner's list in Studio. missing: the portfolio doesn't say.
 * declined: stopped by the AI provider's filters. unfinished: an error, or the visitor left.
 */
export const QUESTION_OUTCOMES = ["answered", "missing", "declined", "unfinished"] as const;
export type QuestionOutcome = (typeof QUESTION_OUTCOMES)[number];

/** Promised to visitors in the chat and on the privacy page. */
export const QUESTION_KEEP_DAYS = 90;

export const QUESTION_MAX = 300;
/** Earlier questions sent along, so follow-ups like "tell me more" make sense. */
export const HISTORY_MAX = 4;
export const ANSWER_MAX = 4000;
