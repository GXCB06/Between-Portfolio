import { hasDatabase } from "@/lib/studio/db";
import { deleteExpiredQuestions } from "@/lib/studio/store";

export const dynamic = "force-dynamic";

/**
 * Called daily by Vercel (see vercel.json), so questions also expire when nobody is asking
 * new ones. Open to anyone: all it can do is delete what is already due.
 */
export async function GET() {
  if (hasDatabase()) await deleteExpiredQuestions();
  return new Response(null, { status: 204 });
}
