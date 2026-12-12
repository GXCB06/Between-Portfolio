import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { hasDatabase } from "@/lib/studio/db";
import { hasImageStorage } from "@/lib/studio/images";
import { isOwnerEmail } from "@/lib/studio/owner";

/** Environment variables that still have to be set before Studio can open. */
export function getMissingSetup(): string[] {
  return [
    ...["AUTH_SECRET", "AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET", "STUDIO_OWNER_EMAILS"].filter(
      (name) => !process.env[name]
    ),
    ...(hasDatabase() ? [] : ["DATABASE_URL"]),
    ...(hasImageStorage() ? [] : ["BLOB_STORE_ID"]),
  ];
}

/**
 * The signed-in owner's email, or null. The allowlist is checked on every call, so
 * removing an address takes effect at once rather than when its session expires.
 */
export async function getOwner(): Promise<string | null> {
  if (getMissingSetup().length > 0) return null;
  const email = (await auth())?.user?.email;
  return email && isOwnerEmail(email) ? email : null;
}

/** For Studio pages: anyone else is sent to the sign-in page. */
export async function requireOwner(): Promise<string> {
  return (await getOwner()) ?? redirect("/studio");
}
