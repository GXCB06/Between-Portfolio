import "server-only";
import { mkdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import type { Row, RunTransaction } from "@/lib/studio/db";

/** Postgres inside this process, stored in .data/. See isLocalStudio. */
export async function openLocal(): Promise<RunTransaction> {
  await mkdir(".data", { recursive: true });
  const db = await PGlite.create(".data/studio-db");
  return (statements) =>
    db.transaction(async (tx) => {
      const results: Row[][] = [];
      for (const { text, params } of statements) {
        results.push((await tx.query<Row>(text, params)).rows);
      }
      return results;
    });
}
