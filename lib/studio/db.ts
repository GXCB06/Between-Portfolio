import "server-only";
import { neon } from "@neondatabase/serverless";

export interface Statement {
  text: string;
  params?: unknown[];
}

export type Row = Record<string, unknown>;

/** Runs the statements in one transaction and returns the rows of each. */
export type RunTransaction = (statements: Statement[]) => Promise<Row[][]>;

/**
 * STUDIO_LOCAL=1 keeps data in .data/ and uploads in public/studio-uploads/, so Studio
 * can be tried without any cloud account. Development only, never in a build.
 */
export const isLocalStudio =
  process.env.NODE_ENV === "development" && process.env.STUDIO_LOCAL === "1";

export function hasDatabase(): boolean {
  return isLocalStudio || Boolean(process.env.DATABASE_URL);
}

const globalForDb = globalThis as typeof globalThis & {
  studioDb?: Promise<RunTransaction>;
};

async function openNeon(): Promise<RunTransaction> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  // Next.js caches fetch by default in some contexts; query results must always be fresh.
  const sql = neon(url, { fetchOptions: { cache: "no-store" } });
  return async (statements) =>
    (await sql.transaction(
      statements.map(({ text, params }) => sql.query(text, params))
    )) as Row[][];
}

async function open(): Promise<RunTransaction> {
  // Spelled out so builds drop the import, and with it the whole local database engine.
  if (process.env.NODE_ENV === "development") {
    if (isLocalStudio) return (await import("@/lib/studio/db-local")).openLocal();
  }
  return openNeon();
}

/** `prepare` creates the tables; it runs once per server process. */
export function connect(prepare: Statement[]): Promise<RunTransaction> {
  if (!globalForDb.studioDb) {
    const opening = open().then(async (run) => {
      await run(prepare);
      return run;
    });
    // A failed connection must not be remembered, or the process could never recover.
    opening.catch(() => {
      globalForDb.studioDb = undefined;
    });
    globalForDb.studioDb = opening;
  }
  return globalForDb.studioDb;
}
