/**
 * Google allows Gemini's free plan to answer visitors everywhere except the European
 * Economic Area, the United Kingdom and Switzerland. On the paid plan, remove this file
 * and its check in the chat route.
 * https://ai.google.dev/gemini-api/terms
 */
const PAID_PLAN_ONLY = new Set([
  // European Union
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU",
  "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK",
  // Parts of France and Finland with a country code of their own
  "AX", "GF", "GP", "MF", "MQ", "RE", "YT",
  // The rest of the European Economic Area, then the UK and Switzerland
  "IS", "LI", "NO", "GB", "CH",
]);

/** `country` comes from Vercel and is missing when the site runs locally. */
export function needsPaidPlan(country: string | null): boolean {
  return country !== null && PAID_PLAN_ONLY.has(country.toUpperCase());
}
