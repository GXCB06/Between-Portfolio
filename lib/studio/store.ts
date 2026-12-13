import "server-only";
import { QUESTION_KEEP_DAYS, type QuestionOutcome } from "@/lib/chat/types";
import { SEED_PORTFOLIOS } from "@/lib/portfolio-seed";
import type { Portfolio, PortfolioContent } from "@/lib/portfolio-types";
import { connect, type Row, type Statement } from "@/lib/studio/db";
import type { ChatQuestion, StudioPortfolio } from "@/lib/studio/types";

const SCHEMA: Statement[] = [
  // Build workers and cold starts can get here at the same time.
  { text: "SELECT pg_advisory_xact_lock(720109)" },
  {
    text: `CREATE TABLE IF NOT EXISTS portfolios (
      slug text PRIMARY KEY,
      position integer NOT NULL,
      version integer NOT NULL DEFAULT 1,
      draft jsonb NOT NULL,
      published jsonb,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`,
  },
  { text: "CREATE TABLE IF NOT EXISTS studio_flags (name text PRIMARY KEY)" },
  {
    text: "CREATE TABLE IF NOT EXISTS chat_usage (day date PRIMARY KEY, questions integer NOT NULL)",
  },
  {
    text: `CREATE TABLE IF NOT EXISTS chat_questions (
      id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      question text NOT NULL,
      outcome text NOT NULL,
      asked_at timestamptz NOT NULL DEFAULT now()
    )`,
  },
  {
    text: "CREATE INDEX IF NOT EXISTS chat_questions_asked_at ON chat_questions (asked_at)",
  },
  {
    // The flag keeps deleted portfolios from coming back on the next cold start.
    text: `WITH first_run AS (
        INSERT INTO studio_flags (name) VALUES ('seeded') ON CONFLICT DO NOTHING RETURNING name
      )
      INSERT INTO portfolios (slug, position, draft, published)
      SELECT book->>'slug', (book->>'position')::int, book->'content', book->'content'
      FROM jsonb_array_elements($1::text::jsonb) AS book
      WHERE EXISTS (SELECT 1 FROM first_run)
      ON CONFLICT DO NOTHING`,
    params: [
      JSON.stringify(
        SEED_PORTFOLIOS.map(({ slug, ...content }, index) => ({
          slug,
          position: SEED_PORTFOLIOS.length - index,
          content,
        }))
      ),
    ],
  },
];

const COLUMNS =
  "slug, version, draft, published, updated_at, (published IS NOT NULL AND draft = published) AS in_sync";

async function query(text: string, params?: unknown[]): Promise<Row[]> {
  const run = await connect(SCHEMA);
  return (await run([{ text, params }]))[0];
}

function toStudioPortfolio(row: Row): StudioPortfolio {
  return {
    slug: row.slug as string,
    version: row.version as number,
    draft: row.draft as PortfolioContent,
    published: row.published as PortfolioContent | null,
    status: row.published === null ? "draft" : row.in_sync ? "live" : "changed",
    updatedAt: new Date(row.updated_at as string | Date).toISOString(),
  };
}

const firstOrNull = (rows: Row[]) => (rows[0] ? toStudioPortfolio(rows[0]) : null);

/** Newest first, the order of the public shelf. */
export async function listPublished(): Promise<Portfolio[]> {
  const rows = await query(
    "SELECT slug, published FROM portfolios WHERE published IS NOT NULL ORDER BY position DESC, slug"
  );
  return rows.map((row) => ({
    ...(row.published as PortfolioContent),
    slug: row.slug as string,
  }));
}

export async function listStudioPortfolios(): Promise<StudioPortfolio[]> {
  const rows = await query(`SELECT ${COLUMNS} FROM portfolios ORDER BY position DESC, slug`);
  return rows.map(toStudioPortfolio);
}

export async function getStudioPortfolio(slug: string): Promise<StudioPortfolio | null> {
  return firstOrNull(await query(`SELECT ${COLUMNS} FROM portfolios WHERE slug = $1`, [slug]));
}

/** Returns false when the slug is already taken. */
export async function createPortfolio(
  slug: string,
  content: PortfolioContent
): Promise<boolean> {
  const rows = await query(
    `INSERT INTO portfolios (slug, position, draft)
     SELECT $1::text, COALESCE(MAX(position), 0) + 1, $2::text::jsonb FROM portfolios
     ON CONFLICT DO NOTHING RETURNING slug`,
    [slug, JSON.stringify(content)]
  );
  return rows.length > 0;
}

/**
 * Returns null when someone saved after `version` was read (or the portfolio is gone),
 * so a stale tab cannot overwrite newer work.
 */
export async function saveDraft(
  slug: string,
  version: number,
  content: PortfolioContent
): Promise<StudioPortfolio | null> {
  return firstOrNull(
    await query(
      `UPDATE portfolios SET draft = $3::text::jsonb, version = version + 1, updated_at = now()
       WHERE slug = $1 AND version = $2 RETURNING ${COLUMNS}`,
      [slug, version, JSON.stringify(content)]
    )
  );
}

export async function publishDraft(
  slug: string,
  version: number
): Promise<StudioPortfolio | null> {
  return firstOrNull(
    await query(
      `UPDATE portfolios SET published = draft, updated_at = now()
       WHERE slug = $1 AND version = $2 RETURNING ${COLUMNS}`,
      [slug, version]
    )
  );
}

export async function unpublish(slug: string): Promise<StudioPortfolio | null> {
  return firstOrNull(
    await query(
      `UPDATE portfolios SET published = NULL, updated_at = now()
       WHERE slug = $1 RETURNING ${COLUMNS}`,
      [slug]
    )
  );
}

export async function deletePortfolio(slug: string): Promise<void> {
  await query("DELETE FROM portfolios WHERE slug = $1", [slug]);
}

/** Adds one to today's chat questions and returns the total. */
export async function countChatQuestion(): Promise<number> {
  const [row] = await query(
    `INSERT INTO chat_usage (day, questions) VALUES (CURRENT_DATE, 1)
     ON CONFLICT (day) DO UPDATE SET questions = chat_usage.questions + 1 RETURNING questions`
  );
  return row.questions as number;
}

const EXPIRED = `asked_at < now() - interval '${QUESTION_KEEP_DAYS} days'`;

export async function deleteExpiredQuestions(): Promise<void> {
  await query(`DELETE FROM chat_questions WHERE ${EXPIRED}`);
}

export async function addQuestion(question: string, outcome: QuestionOutcome): Promise<void> {
  await query(
    `WITH expired AS (DELETE FROM chat_questions WHERE ${EXPIRED})
     INSERT INTO chat_questions (question, outcome) VALUES ($1, $2)`,
    [question, outcome]
  );
}

/** Newest first. Without an outcome, every question. */
export async function listQuestions(
  outcome: QuestionOutcome | null,
  limit: number,
  offset: number
): Promise<ChatQuestion[]> {
  const rows = await query(
    `SELECT id, question, outcome, asked_at FROM chat_questions
     WHERE NOT (${EXPIRED}) AND ($1::text IS NULL OR outcome = $1)
     ORDER BY asked_at DESC, id DESC LIMIT $2 OFFSET $3`,
    [outcome, limit, offset]
  );
  return rows.map((row) => ({
    id: row.id as number,
    question: row.question as string,
    outcome: row.outcome as QuestionOutcome,
    askedAt: new Date(row.asked_at as string | Date).toISOString(),
  }));
}

export async function countQuestions(): Promise<Partial<Record<QuestionOutcome, number>>> {
  const rows = await query(
    `SELECT outcome, count(*)::int AS total FROM chat_questions
     WHERE NOT (${EXPIRED}) GROUP BY outcome`
  );
  return Object.fromEntries(rows.map((row) => [row.outcome, row.total]));
}

export async function deleteQuestion(id: number): Promise<void> {
  await query("DELETE FROM chat_questions WHERE id = $1", [id]);
}

/** Swaps the portfolio with its neighbour on the shelf. */
export async function movePortfolio(slug: string, direction: "up" | "down"): Promise<void> {
  const [compare, order] = direction === "up" ? [">", "ASC"] : ["<", "DESC"];
  await query(
    `WITH moving AS (
        SELECT slug, position FROM portfolios WHERE slug = $1
      ), neighbour AS (
        SELECT p.slug, p.position FROM portfolios p, moving
        WHERE p.position ${compare} moving.position ORDER BY p.position ${order} LIMIT 1
      )
      UPDATE portfolios p
      SET position = CASE WHEN p.slug = moving.slug THEN neighbour.position ELSE moving.position END
      FROM moving, neighbour WHERE p.slug IN (moving.slug, neighbour.slug)`,
    [slug]
  );
}
