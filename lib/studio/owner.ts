import "server-only";

/** Comma-separated. Kept in an environment variable because this repository is public. */
export function isOwnerEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return (process.env.STUDIO_OWNER_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}
