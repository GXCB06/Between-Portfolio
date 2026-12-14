import "server-only";
import type { ChatError } from "@/lib/chat/types";
import { hasDatabase } from "@/lib/studio/db";
import { countChatQuestion } from "@/lib/studio/store";

/** Every visitor together. Keeps one bad day from using up the month's AI budget. */
const DAILY_MAX = 300;
const VISITOR_MAX = 12;
const VISITOR_WINDOW_MS = 10 * 60_000;

// Kept in memory, so each server instance counts on its own: enough to stop someone
// holding down Enter. The daily total is shared through the database when there is one,
// and the spending limit on the API key is the hard stop.
const visitors = new Map<string, number[]>();
let today = { day: "", count: 0 };

/** Counts this question. Returns the limit it goes over, or null when the AI may have it. */
export async function takeQuestion(visitor: string): Promise<ChatError | null> {
  const now = Date.now();
  for (const [key, times] of visitors) {
    if (now - times[times.length - 1] > VISITOR_WINDOW_MS) visitors.delete(key);
  }
  const recent = (visitors.get(visitor) ?? []).filter((time) => now - time < VISITOR_WINDOW_MS);
  if (recent.length >= VISITOR_MAX) return "busy";
  visitors.set(visitor, [...recent, now]);

  if (hasDatabase()) return (await countChatQuestion()) <= DAILY_MAX ? null : "used_up";

  const day = new Date(now).toISOString().slice(0, 10);
  today = { day, count: today.day === day ? today.count + 1 : 1 };
  return today.count <= DAILY_MAX ? null : "used_up";
}
