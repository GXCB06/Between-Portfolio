/**
 * Hostname of the site's own public Blob store, or null when none is connected.
 * Also used by next.config.ts, so only this store (not every store on Vercel) can be
 * loaded by the page or run through the image optimizer.
 */
export function getBlobHost(): string | null {
  const id =
    process.env.BLOB_STORE_ID?.replace(/^store_/, "") ||
    process.env.BLOB_READ_WRITE_TOKEN?.split("_")[3];
  return id ? `${id.toLowerCase()}.public.blob.vercel-storage.com` : null;
}
