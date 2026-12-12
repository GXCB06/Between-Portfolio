import { NextResponse } from "next/server";
import { getOwner } from "@/lib/studio/access";
import { storeImage } from "@/lib/studio/images";
import { slugSchema } from "@/lib/studio/schema";
import { getStudioPortfolio } from "@/lib/studio/store";
import { MAX_UPLOAD_BYTES } from "@/lib/studio/types";

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

/** POST /api/studio/images?slug=<portfolio> with one image as the body. */
export async function POST(request: Request) {
  if (!(await getOwner())) return fail(401, "หมดเวลาล็อกอิน เข้าสู่ระบบใหม่อีกครั้ง");
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES) {
    return fail(413, "ไฟล์ใหญ่เกินไป");
  }

  try {
    const slug = slugSchema.safeParse(new URL(request.url).searchParams.get("slug"));
    if (!slug.success || !(await getStudioPortfolio(slug.data))) {
      return fail(404, "ไม่พบพอร์ตเล่มนี้");
    }
    const bytes = await request.arrayBuffer();
    if (bytes.byteLength > MAX_UPLOAD_BYTES) return fail(413, "ไฟล์ใหญ่เกินไป");

    const url = await storeImage(slug.data, bytes);
    return url
      ? NextResponse.json({ url })
      : fail(415, "เปิดเป็นภาพไม่ได้ ใช้ PNG, JPG หรือ WebP");
  } catch (error) {
    console.error("Studio image upload failed", error);
    return fail(502, "เก็บภาพไม่สำเร็จ ลองใหม่อีกครั้ง");
  }
}
