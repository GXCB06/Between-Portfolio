import { unzip } from "fflate";
import { PAGE_HEIGHT, PAGE_WIDTH } from "@/lib/portfolio-types";
import { MAX_UPLOAD_BYTES } from "@/lib/studio/types";

export const ACCEPTED_FILES = ".png,.jpg,.jpeg,.webp,.zip";

const PARALLEL_UPLOADS = 3;
const IMAGE_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};

const extension = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

async function unzipImages(zip: File): Promise<File[]> {
  const data = new Uint8Array(await zip.arrayBuffer());
  const entries = await new Promise<Record<string, Uint8Array>>((resolve, reject) => {
    unzip(
      data,
      {
        // Macs add a __MACOSX folder of "._" files that only look like images.
        filter: ({ name }) =>
          extension(name) in IMAGE_TYPES && !/(^|\/)(__MACOSX\/|\.)/.test(name),
      },
      (error, files) => (error ? reject(error) : resolve(files))
    );
  });
  return Object.entries(entries).map(
    ([name, bytes]) =>
      new File([bytes as Uint8Array<ArrayBuffer>], name, { type: IMAGE_TYPES[extension(name)] })
  );
}

/** Opens zips and returns the images in page order: 2.png comes before 10.png. */
export async function collectImages(
  files: File[]
): Promise<{ images: File[]; skipped: string[] }> {
  const images: File[] = [];
  const skipped: string[] = [];

  for (const file of files) {
    if (extension(file.name) in IMAGE_TYPES) {
      images.push(file);
    } else if (extension(file.name) === "zip") {
      const found = await unzipImages(file).catch(() => []);
      if (found.length > 0) images.push(...found);
      else skipped.push(file.name);
    } else {
      skipped.push(file.name);
    }
  }

  images.sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  return { images, skipped };
}

/** The server makes the final image; this only shrinks files too large to send. */
async function fitUploadLimit(file: File): Promise<Blob> {
  if (file.size <= MAX_UPLOAD_BYTES) return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, PAGE_WIDTH / bitmap.width, PAGE_HEIGHT / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("ย่อภาพไม่ได้");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("ย่อภาพไม่ได้"))),
      "image/jpeg",
      0.95
    );
  });
}

/** Uploads one image and returns its URL. Errors carry a message to show. */
export async function uploadImage(slug: string, file: File): Promise<string> {
  const body = await fitUploadLimit(file).catch(() => {
    throw new Error("เปิดเป็นภาพไม่ได้");
  });
  const response = await fetch(`/api/studio/images?slug=${slug}`, { method: "POST", body }).catch(
    () => {
      throw new Error("เชื่อมต่ออินเทอร์เน็ตไม่ได้");
    }
  );
  const result: { url?: string; error?: string } = await response.json().catch(() => ({}));
  if (!response.ok || !result.url) throw new Error(result.error ?? "อัปไม่สำเร็จ");
  return result.url;
}

/** Uploads in parallel but keeps the order of `files`; failed ones are reported, not thrown. */
export async function uploadImages(
  slug: string,
  files: File[],
  onProgress: (done: number) => void
): Promise<{ urls: string[]; failed: { name: string; reason: string }[] }> {
  const urls: (string | null)[] = files.map(() => null);
  const failed: { name: string; reason: string }[] = [];
  let next = 0;
  let done = 0;

  const worker = async () => {
    while (next < files.length) {
      const index = next++;
      try {
        urls[index] = await uploadImage(slug, files[index]);
      } catch (error) {
        const reason = error instanceof Error ? error.message : "อัปไม่สำเร็จ";
        failed.push({ name: files[index].name, reason });
      }
      onProgress(++done);
    }
  };
  await Promise.all(Array.from({ length: PARALLEL_UPLOADS }, worker));

  return { urls: urls.filter((url) => url !== null), failed };
}
