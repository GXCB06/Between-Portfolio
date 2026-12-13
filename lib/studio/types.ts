import type { QuestionOutcome } from "@/lib/chat/types";
import type { PortfolioContent } from "@/lib/portfolio-types";

/** draft: never published, or hidden. changed: live, with edits visitors can't see yet. */
export type PortfolioStatus = "draft" | "live" | "changed";

export interface StudioPortfolio {
  slug: string;
  /** Goes up with every save; sent back with the next one to detect a stale tab. */
  version: number;
  draft: PortfolioContent;
  published: PortfolioContent | null;
  status: PortfolioStatus;
  updatedAt: string;
}

export interface ChatQuestion {
  id: number;
  question: string;
  outcome: QuestionOutcome;
  askedAt: string;
}

export type ActionResult<T = unknown> = ({ ok: true } & T) | { ok: false; error: string };

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX = 60;
/** Studio pages of their own, at the same level as /studio/[slug]. */
export const RESERVED_SLUGS = ["questions"];
export const MAX_PAGES = 80;
export const MAX_LINKS = 6;
export const NOTES_MAX = 2000;
/** Vercel rejects request bodies over 4.5 MB. */
export const MAX_UPLOAD_BYTES = 4_000_000;
