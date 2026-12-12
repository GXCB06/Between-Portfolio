import "server-only";
import { randomUUID } from "node:crypto";
import { del, list, put } from "@vercel/blob";
import sharp from "sharp";
import { getBlobHost } from "@/lib/blob-host";
import { PAGE_HEIGHT, PAGE_WIDTH, type PortfolioContent } from "@/lib/portfolio-types";
import { isLocalStudio } from "@/lib/studio/db";

const LOCAL_PREFIX = "/studio-uploads";
const ALLOWED_FORMATS = new Set(["png", "jpeg", "webp"]);
/** Short, so a deleted page also leaves the CDN and image optimizer soon after. */
const CACHE_SECONDS = 60 * 60;

export function hasImageStorage(): boolean {
  return isLocalStudio || getBlobHost() !== null;
}

/**
 * Resizes to the site's page size and drops metadata such as GPS position and author.
 * Returns null when the bytes are not an image we accept.
 */
async function normalizeImage(bytes: ArrayBuffer): Promise<Buffer | null> {
  try {
    const image = sharp(Buffer.from(bytes), { limitInputPixels: 60_000_000 });
    const { format } = await image.metadata();
    if (!format || !ALLOWED_FORMATS.has(format)) return null;
    return await image
      .rotate()
      .resize(PAGE_WIDTH, PAGE_HEIGHT, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    return null;
  }
}

/** Stores one page image and returns its URL, or null when it is not a usable image. */
export async function storeImage(slug: string, bytes: ArrayBuffer): Promise<string | null> {
  const image = await normalizeImage(bytes);
  if (!image) return null;
  // The random name keeps drafts from being guessed: the store itself is public.
  const path = `portfolios/${slug}/${randomUUID()}.webp`;

  if (isLocalStudio) {
    const { mkdir, writeFile } = await import("node:fs/promises");
    await mkdir(`public${LOCAL_PREFIX}/portfolios/${slug}`, { recursive: true });
    await writeFile(`public${LOCAL_PREFIX}/${path}`, image);
    return `${LOCAL_PREFIX}/${path}`;
  }

  const { url } = await put(path, image, {
    access: "public",
    contentType: "image/webp",
    cacheControlMaxAge: CACHE_SECONDS,
  });
  return url;
}

/** True for images uploaded to this portfolio, as opposed to ones shipped with the site. */
function isUpload(slug: string, url: string): boolean {
  const host = getBlobHost();
  const base = isLocalStudio ? LOCAL_PREFIX : host && `https://${host}`;
  return (
    Boolean(base) &&
    url.startsWith(`${base}/`) &&
    new RegExp(`^/portfolios/${slug}/[0-9a-f-]{36}\\.webp$`).test(url.slice(base!.length))
  );
}

/** A page may only show its own portfolio's images, never an address from elsewhere. */
export function isAllowedImage(slug: string, url: string): boolean {
  return isUpload(slug, url) || new RegExp(`^/portfolios/${slug}/\\d{2}\\.webp$`).test(url);
}

type Versions = { draft: PortfolioContent; published: PortfolioContent | null };

const imagesOf = ({ draft, published }: Versions) =>
  [...draft.pages, ...(published?.pages ?? [])].map((page) => page.image);

/** Deletes uploads that `before` used and `after` no longer does. */
export async function deleteUnusedImages(
  slug: string,
  before: Versions,
  after: Versions
): Promise<void> {
  const inUse = new Set(imagesOf(after));
  const unused = [...new Set(imagesOf(before))].filter(
    (url) => isUpload(slug, url) && !inUse.has(url)
  );
  if (unused.length === 0) return;

  if (isLocalStudio) {
    const { rm } = await import("node:fs/promises");
    await Promise.all(unused.map((url) => rm(`public${url}`, { force: true })));
    return;
  }
  await del(unused);
}

/** Deletes every upload of a deleted portfolio, including ones that were never saved. */
export async function deleteAllImages(slug: string): Promise<void> {
  if (isLocalStudio) {
    const { rm } = await import("node:fs/promises");
    await rm(`public${LOCAL_PREFIX}/portfolios/${slug}`, { recursive: true, force: true });
    return;
  }
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: `portfolios/${slug}/`, cursor });
    if (page.blobs.length > 0) await del(page.blobs.map(({ url }) => url));
    cursor = page.cursor;
  } while (cursor);
}
