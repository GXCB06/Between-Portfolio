"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import type { PortfolioContent } from "@/lib/portfolio-types";
import { PORTFOLIOS_TAG } from "@/lib/portfolios";
import { getOwner } from "@/lib/studio/access";
import { deleteAllImages, deleteUnusedImages, isAllowedImage } from "@/lib/studio/images";
import { contentSchema, slugSchema } from "@/lib/studio/schema";
import * as store from "@/lib/studio/store";
import { RESERVED_SLUGS, type ActionResult, type StudioPortfolio } from "@/lib/studio/types";

type PortfolioResult = ActionResult<{ portfolio: StudioPortfolio }>;

const STALE = "เล่มนี้ถูกแก้จากแท็บหรือเครื่องอื่น โหลดหน้านี้ใหม่ก่อนแก้ต่อ";

const fail = (error: string) => ({ ok: false as const, error });

/** Names the page a problem is on, since the form itself is not on screen when saving. */
function describeIssue({ issues: [issue] }: z.ZodError): string {
  const [field, index] = issue?.path ?? [];
  const message = issue?.message ?? "ข้อมูลไม่ถูกต้อง";
  return field === "pages" && typeof index === "number"
    ? `หน้า ${index + 1}: ${message}`
    : message;
}

/** Server actions are public endpoints, so each one checks the owner and its input again. */
async function asOwner<T>(work: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  if (!(await getOwner())) return fail("หมดเวลาล็อกอิน เปิด Studio ในแท็บใหม่แล้วเข้าสู่ระบบอีกครั้ง");
  try {
    return await work();
  } catch (error) {
    if (error instanceof z.ZodError) return fail(describeIssue(error));
    console.error("Studio action failed", error);
    return fail("ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง");
  }
}

/** Leftover files are not shown anywhere, so failing to delete them must not fail the save. */
async function cleanUp(deletion: Promise<void>) {
  try {
    await deletion;
  } catch (error) {
    console.error("Could not delete unused images", error);
  }
}

export async function signInAction() {
  await signIn("google", { redirectTo: "/studio" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/studio" });
}

export async function createPortfolioAction(input: {
  title: string;
  slug: string;
  period: string;
}): Promise<ActionResult> {
  const result = await asOwner(async () => {
    const slug = slugSchema.safeParse(input.slug);
    if (!slug.success) return fail("ลิงก์ใช้ได้เฉพาะ a-z ตัวเล็ก ตัวเลข และขีดกลาง");
    if (RESERVED_SLUGS.includes(slug.data)) return fail("ลิงก์นี้ใช้ไม่ได้ ลองชื่ออื่น");
    const content = contentSchema.parse({
      title: input.title,
      period: input.period,
      tabLabel: "",
      description: "",
      pages: [],
    });
    const created = await store.createPortfolio(slug.data, content);
    return created ? { ok: true as const, slug: slug.data } : fail("มีเล่มที่ใช้ลิงก์นี้แล้ว");
  });
  if (!result.ok) return result;
  redirect(`/studio/${result.slug}`);
}

export async function saveDraftAction(
  slugInput: string,
  version: number,
  input: PortfolioContent
): Promise<PortfolioResult> {
  return asOwner(async () => {
    const slug = slugSchema.parse(slugInput);
    const content = contentSchema.parse(input);
    if (!content.pages.every((page) => isAllowedImage(slug, page.image))) {
      return fail("มีหน้าที่ใช้ภาพจากที่อื่น ลบหน้านั้นแล้วอัปใหม่");
    }
    const before = await store.getStudioPortfolio(slug);
    const portfolio = await store.saveDraft(slug, z.int().parse(version), content);
    if (!before || !portfolio) return fail(STALE);
    await cleanUp(deleteUnusedImages(slug, before, portfolio));
    return { ok: true, portfolio };
  });
}

export async function publishAction(
  slugInput: string,
  version: number
): Promise<PortfolioResult> {
  return asOwner(async () => {
    const slug = slugSchema.parse(slugInput);
    const before = await store.getStudioPortfolio(slug);
    if (!before) return fail(STALE);
    if (before.draft.pages.length === 0) return fail("ใส่อย่างน้อย 1 หน้าก่อนเผยแพร่");
    const portfolio = await store.publishDraft(slug, z.int().parse(version));
    if (!portfolio) return fail(STALE);
    revalidateTag(PORTFOLIOS_TAG);
    await cleanUp(deleteUnusedImages(slug, before, portfolio));
    return { ok: true, portfolio };
  });
}

export async function unpublishAction(slugInput: string): Promise<PortfolioResult> {
  return asOwner(async () => {
    const slug = slugSchema.parse(slugInput);
    const before = await store.getStudioPortfolio(slug);
    const portfolio = await store.unpublish(slug);
    if (!before || !portfolio) return fail(STALE);
    revalidateTag(PORTFOLIOS_TAG);
    await cleanUp(deleteUnusedImages(slug, before, portfolio));
    return { ok: true, portfolio };
  });
}

export async function deletePortfolioAction(slugInput: string): Promise<ActionResult> {
  const result = await asOwner(async () => {
    const slug = slugSchema.parse(slugInput);
    await store.deletePortfolio(slug);
    revalidateTag(PORTFOLIOS_TAG);
    await cleanUp(deleteAllImages(slug));
    return { ok: true as const };
  });
  if (!result.ok) return result;
  redirect("/studio");
}

export async function deleteQuestionAction(id: number): Promise<ActionResult> {
  return asOwner(async () => {
    await store.deleteQuestion(z.int().parse(id));
    revalidatePath("/studio/questions");
    return { ok: true };
  });
}

export async function movePortfolioAction(
  slugInput: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  return asOwner(async () => {
    await store.movePortfolio(slugSchema.parse(slugInput), direction === "up" ? "up" : "down");
    revalidateTag(PORTFOLIOS_TAG);
    return { ok: true };
  });
}
