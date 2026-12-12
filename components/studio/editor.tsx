"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Star, Upload, X } from "lucide-react";
import {
  deletePortfolioAction,
  publishAction,
  saveDraftAction,
  unpublishAction,
} from "@/app/studio/actions";
import { PageDialog } from "@/components/studio/page-dialog";
import {
  Dialog,
  ErrorMessage,
  Field,
  ICON_BUTTON,
  INPUT,
  StatusBadge,
} from "@/components/studio/ui";
import { ACCEPTED_FILES, collectImages, uploadImages } from "@/components/studio/upload";
import { Button } from "@/components/ui/button";
import { EXTERNAL_LINK_PROPS } from "@/lib/links";
import { pageHref, type PortfolioContent, type PortfolioPage } from "@/lib/portfolio-types";
import { MAX_PAGES, type StudioPortfolio } from "@/lib/studio/types";
import { cn } from "@/lib/utils";

type Busy = "saving" | "publishing" | "unpublishing" | "deleting" | null;
type Confirm = "publish" | "unpublish" | "delete" | null;

const LEAVE_WARNING = "มีการแก้ไขที่ยังไม่ได้บันทึก ออกจากหน้านี้เลยไหม?";

const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

export function StudioEditor({ initial }: { initial: StudioPortfolio }) {
  const router = useRouter();
  const { slug } = initial;

  /** Last version the server confirmed. */
  const [saved, setSaved] = useState(initial);
  const [content, setContent] = useState<PortfolioContent>(initial.draft);
  const [isDirty, setIsDirty] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [error, setError] = useState<string | null>(null);
  const [openPageId, setOpenPageId] = useState<string | null>(null);
  const [upload, setUpload] = useState<{ done: number; total: number } | null>(null);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /** Counts edits, so a save only clears the unsaved mark if nothing changed meanwhile. */
  const editsRef = useRef(0);

  const { pages } = content;
  const openIndex = pages.findIndex((page) => page.id === openPageId);
  const publishedImages = new Set(saved.published?.pages.map((page) => page.image));
  const newPages = pages.filter((page) => !publishedImages.has(page.image)).length;
  const canPublish =
    pages.length > 0 && (isDirty || saved.status !== "live") && !busy && !upload;

  const edit = (change: (current: PortfolioContent) => PortfolioContent) => {
    editsRef.current += 1;
    setIsDirty(true);
    setContent(change);
  };
  const editPages = (change: (pages: PortfolioPage[]) => PortfolioPage[]) =>
    edit((current) => ({ ...current, pages: change(current.pages) }));

  const movePage = (id: string, to: number) =>
    editPages((current) => {
      const from = current.findIndex((page) => page.id === id);
      if (from < 0 || to < 0 || to >= current.length || from === to) return current;
      const next = [...current];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  useEffect(() => {
    if (!isDirty && !upload) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty, upload]);

  /** Saves if needed and returns the version now on the server, or null when it failed. */
  const save = async (): Promise<number | null> => {
    if (!isDirty) return saved.version;
    const edits = editsRef.current;
    const result = await saveDraftAction(slug, saved.version, content);
    if (!result.ok) {
      setError(result.error);
      return null;
    }
    setSaved(result.portfolio);
    if (editsRef.current === edits) setIsDirty(false);
    return result.portfolio.version;
  };

  /** Runs one server task at a time and turns a lost connection into a message. */
  const run = async (kind: NonNullable<Busy>, task: () => Promise<void>) => {
    if (busy) return;
    setError(null);
    setBusy(kind);
    try {
      await task();
    } catch {
      setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ งานที่แก้ยังอยู่ในหน้านี้ ลองใหม่อีกครั้ง");
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  const publish = () =>
    run("publishing", async () => {
      const version = await save();
      if (version === null) return;
      const result = await publishAction(slug, version);
      if (result.ok) setSaved(result.portfolio);
      else setError(result.error);
    });

  const unpublish = () =>
    run("unpublishing", async () => {
      const result = await unpublishAction(slug);
      if (result.ok) setSaved(result.portfolio);
      else setError(result.error);
    });

  const remove = () =>
    run("deleting", async () => {
      const result = await deletePortfolioAction(slug);
      // A successful delete redirects to the list instead of returning.
      if (result && !result.ok) setError(result.error);
    });

  const preview = () =>
    run("saving", async () => {
      if ((await save()) !== null) router.push(`/studio/${slug}/preview`);
    });

  const addFiles = async (files: File[]) => {
    if (files.length === 0 || upload) return;
    setError(null);
    setUpload({ done: 0, total: 0 });
    try {
      const { images, skipped } = await collectImages(files);
      const room = MAX_PAGES - pages.length;
      const accepted = images.slice(0, room);
      setUpload({ done: 0, total: accepted.length });
      const { urls, failed } = await uploadImages(slug, accepted, (done) =>
        setUpload({ done, total: accepted.length })
      );
      if (urls.length > 0) {
        const added = urls.map((image) => ({
          id: crypto.randomUUID(),
          image,
          title: "",
          section: "",
        }));
        editPages((current) => [...current, ...added]);
      }
      const problems = [
        ...failed.map(({ name, reason }) => `${name}: ${reason}`),
        ...skipped.map((name) => `${name}: ใช้ได้เฉพาะ PNG, JPG, WebP หรือ zip ที่มีภาพ`),
        ...(images.length > room ? [`ใส่ได้ไม่เกิน ${MAX_PAGES} หน้าต่อเล่ม`] : []),
      ];
      if (problems.length > 0) setError(problems.join(" · "));
    } finally {
      setUpload(null);
    }
  };

  const dropZone = {
    onDragOver: (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setIsDropTarget(true);
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDropTarget(false);
    },
    onDrop: (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      setIsDropTarget(false);
      addFiles([...event.dataTransfer.files]);
    },
  };

  const saveState = busy === "saving" ? "กำลังบันทึก…" : isDirty ? "ยังไม่ได้บันทึก" : "บันทึกแล้ว";

  return (
    // Scrolls by itself: the site-wide overflow-x on <body> would stop the header from sticking.
    <div className="h-dvh overflow-y-auto">
      <header className="sticky top-0 z-20 border-b border-[#ECECEC] bg-white">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 sm:px-6">
          <Link
            href="/studio"
            className="flex h-11 items-center gap-2 rounded-full px-3 text-[14px] font-semibold text-black hover:bg-black/5"
            onClick={(event) => {
              if ((isDirty || upload) && !window.confirm(LEAVE_WARNING)) event.preventDefault();
            }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            ทุกเล่ม
          </Link>
          <StatusBadge status={saved.status} />
          <p className="text-[13px] text-[#666666]" aria-live="polite">
            {saveState}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="ghost"
              className="px-3"
              disabled={Boolean(busy || upload) || pages.length === 0}
              onClick={preview}
            >
              ดูตัวอย่าง
            </Button>
            <Button
              variant="secondary"
              className="px-4"
              disabled={!isDirty || Boolean(busy || upload)}
              onClick={() => run("saving", async () => void (await save()))}
            >
              บันทึกร่าง
            </Button>
            <Button className="px-4" disabled={!canPublish} onClick={() => setConfirm("publish")}>
              เผยแพร่
            </Button>
          </div>
        </div>
        {error && (
          <div className="mx-auto flex max-w-[1180px] items-start gap-1 px-3 pb-3 sm:px-6">
            <div className="max-h-[30dvh] min-w-0 flex-1 overflow-y-auto">
              <ErrorMessage>{error}</ErrorMessage>
            </div>
            <button
              type="button"
              className={ICON_BUTTON}
              aria-label="ปิดข้อความแจ้งเตือน"
              onClick={() => setError(null)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </header>

      <main id="main-content" className="mx-auto max-w-[1180px] px-5 pb-24 pt-8 sm:px-8">
        <h1 className="break-words text-[28px] font-bold leading-tight tracking-[-0.01em] text-black md:text-[36px]">
          {content.title || "ไม่มีชื่อ"}
        </h1>
        {saved.published && (
          <a
            href={pageHref(slug, 1)}
            {...EXTERNAL_LINK_PROPS}
            className="mt-2 inline-flex items-center gap-1 text-[14px] font-medium text-[#494949] underline underline-offset-4 hover:text-black"
          >
            เปิดเล่มนี้บนเว็บ
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}

        <section aria-labelledby="details-heading" className="mt-8">
          <h2 id="details-heading" className="text-[18px] font-bold text-black">
            ข้อมูลเล่ม
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Field label="ชื่อเล่ม">
              <input
                className={INPUT}
                value={content.title}
                maxLength={100}
                onChange={(event) => edit((c) => ({ ...c, title: event.target.value }))}
              />
            </Field>
            <Field label="ชื่อสั้นบนแท็บหน้าแรก">
              <input
                className={INPUT}
                value={content.tabLabel}
                maxLength={30}
                placeholder={content.title}
                onChange={(event) => edit((c) => ({ ...c, tabLabel: event.target.value }))}
              />
            </Field>
            <Field label="ช่วงเวลา">
              <input
                className={INPUT}
                value={content.period}
                maxLength={40}
                placeholder="2026"
                onChange={(event) => edit((c) => ({ ...c, period: event.target.value }))}
              />
            </Field>
            <div className="md:col-span-3">
              <Field label="คำอธิบายสั้น">
                <textarea
                  className={cn(INPUT, "min-h-[76px] resize-y")}
                  value={content.description}
                  maxLength={300}
                  rows={2}
                  onChange={(event) => edit((c) => ({ ...c, description: event.target.value }))}
                />
              </Field>
            </div>
          </div>
        </section>

        <section aria-labelledby="pages-heading" className="mt-12" {...dropZone}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="pages-heading" className="text-[18px] font-bold text-black">
              หน้าในเล่ม{pages.length > 0 && ` (${pages.length})`}
            </h2>
            {pages.length > 0 && (
              <Button
                variant="secondary"
                disabled={Boolean(upload)}
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                เพิ่มหน้า
              </Button>
            )}
          </div>
          {pages.length > 0 && (
            <p className="mt-1 text-[14px] text-[#666666]">
              หน้าแรกเป็นปก ลากหรือกดลูกศรเพื่อเรียง กดที่ภาพเพื่อแก้ชื่อและลิงก์
            </p>
          )}

          <input
            ref={fileRef}
            type="file"
            multiple
            accept={ACCEPTED_FILES}
            className="hidden"
            aria-label="เลือกไฟล์ภาพหรือ zip"
            onChange={(event) => {
              addFiles([...(event.target.files ?? [])]);
              event.target.value = "";
            }}
          />

          {upload && (
            <div className="mt-4" role="status">
              <p className="text-[14px] font-medium text-black">
                {upload.total > 0
                  ? `กำลังอัป ${upload.done} จาก ${upload.total} หน้า`
                  : "กำลังเปิดไฟล์…"}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#ECECEC]">
                <div
                  className="h-full rounded-full bg-black transition-[width]"
                  style={{ width: `${upload.total ? (upload.done / upload.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          )}

          {pages.length === 0 ? (
            <button
              type="button"
              disabled={Boolean(upload)}
              onClick={() => fileRef.current?.click()}
              className={cn(
                "mt-4 flex w-full flex-col items-center rounded-[20px] border-2 border-dashed px-6 py-16 text-center transition-colors disabled:opacity-50",
                isDropTarget
                  ? "border-black bg-[#F2F2F2]"
                  : "border-[#CFCFCF] hover:border-black hover:bg-[#FAFAFA]"
              )}
            >
              <Upload className="h-7 w-7 text-black" aria-hidden="true" />
              <span className="mt-4 text-[17px] font-semibold text-black">
                ลากไฟล์จาก Canva มาวาง หรือกดเพื่อเลือก
              </span>
              <span className="mt-1.5 text-[14px] text-[#666666]">
                zip, PNG, JPG หรือ WebP เรียงตามเลขในชื่อไฟล์ให้
              </span>
            </button>
          ) : (
            <ol
              className={cn(
                "mt-5 grid grid-cols-2 gap-x-4 gap-y-6 rounded-[12px] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5",
                isDropTarget && "outline-2 outline-dashed outline-offset-8 outline-black"
              )}
            >
              {pages.map((page, index) => (
                <li
                  key={page.id}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", page.id);
                    setDraggedId(page.id);
                  }}
                  onDragEnter={() => {
                    if (draggedId && draggedId !== page.id) movePage(draggedId, index);
                  }}
                  onDragOver={(event) => {
                    if (draggedId) event.preventDefault();
                  }}
                  onDragEnd={() => setDraggedId(null)}
                  className={cn("min-w-0", draggedId === page.id && "opacity-40")}
                >
                  <button
                    type="button"
                    onClick={() => setOpenPageId(page.id)}
                    aria-label={`แก้หน้า ${index + 1}${page.title && `: ${page.title}`}`}
                    className="relative block aspect-[1414/2000] w-full cursor-grab overflow-hidden rounded-[6px] bg-[#F2F2F2] ring-1 ring-black/10 transition hover:ring-2 hover:ring-black active:cursor-grabbing"
                  >
                    <Image
                      src={page.image}
                      alt=""
                      fill
                      sizes="(max-width: 639px) 45vw, 210px"
                      draggable={false}
                      className="object-contain"
                    />
                    {page.featured !== undefined && (
                      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow">
                        <Star className="h-4 w-4 fill-black text-black" aria-hidden="true" />
                        <span className="sr-only">โชว์หน้าแรก</span>
                      </span>
                    )}
                  </button>
                  <div className="mt-1 flex items-center">
                    <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-black">
                      {index + 1}. {page.title || <span className="text-[#767676]">ยังไม่มีชื่อ</span>}
                    </p>
                    <button
                      type="button"
                      className={cn(ICON_BUTTON, "w-8")}
                      aria-label={`เลื่อนหน้า ${index + 1} ไปก่อนหน้า`}
                      disabled={index === 0}
                      onClick={() => movePage(page.id, index - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className={cn(ICON_BUTTON, "w-8")}
                      aria-label={`เลื่อนหน้า ${index + 1} ไปถัดไป`}
                      disabled={index === pages.length - 1}
                      onClick={() => movePage(page.id, index + 1)}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section
          aria-label="ซ่อนหรือลบ"
          className="mt-16 flex flex-wrap gap-2 border-t border-[#ECECEC] pt-6"
        >
          {saved.published && (
            <Button
              variant="secondary"
              disabled={Boolean(busy || upload)}
              onClick={() => setConfirm("unpublish")}
            >
              ซ่อนจากเว็บ
            </Button>
          )}
          <Button
            variant="ghost"
            className="text-[#9B1C1C]"
            disabled={Boolean(busy || upload)}
            onClick={() => setConfirm("delete")}
          >
            ลบทั้งเล่ม
          </Button>
        </section>
      </main>

      {openIndex >= 0 && (
        <PageDialog
          slug={slug}
          page={pages[openIndex]}
          number={openIndex + 1}
          count={pages.length}
          sections={[...new Set(pages.map((page) => page.section).filter(Boolean))]}
          onChange={(change) => {
            const { id } = pages[openIndex];
            editPages((current) =>
              current.map((page) => (page.id === id ? { ...page, ...change } : page))
            );
          }}
          onGoTo={(number) => setOpenPageId(pages[number - 1].id)}
          onDelete={() => {
            const { id } = pages[openIndex];
            setOpenPageId(null);
            editPages((current) => current.filter((page) => page.id !== id));
          }}
          onClose={() => setOpenPageId(null)}
        />
      )}

      {confirm === "publish" && (
        <ConfirmDialog
          title="เผยแพร่ขึ้นเว็บ?"
          action={busy ? "กำลังเผยแพร่…" : "เผยแพร่"}
          isBusy={Boolean(busy)}
          onConfirm={publish}
          onClose={() => setConfirm(null)}
        >
          <p>ทุกคนที่เข้าเว็บจะเห็นเล่มนี้ทันที</p>
          {newPages > 0 && (
            <p className="mt-3 rounded-[10px] bg-[#FDF5E1] px-4 py-3 text-[#5E3F0B]">
              มีภาพใหม่ {newPages} หน้า ตรวจแล้วใช่ไหมว่าไม่มีเลขบัตรประชาชน เบอร์โทร รหัสนิสิต
              หรือข้อมูลของเพื่อนร่วมทีม
            </p>
          )}
        </ConfirmDialog>
      )}
      {confirm === "unpublish" && (
        <ConfirmDialog
          title="ซ่อนจากเว็บ?"
          action={busy ? "กำลังซ่อน…" : "ซ่อน"}
          isBusy={Boolean(busy)}
          onConfirm={unpublish}
          onClose={() => setConfirm(null)}
        >
          <p>เล่มนี้จะหายจากเว็บและลิงก์เดิมจะเปิดไม่ได้ ฉบับร่างยังอยู่ เผยแพร่ใหม่ได้ทุกเมื่อ</p>
        </ConfirmDialog>
      )}
      {confirm === "delete" && (
        <ConfirmDialog
          title="ลบทั้งเล่ม?"
          action={busy ? "กำลังลบ…" : "ลบถาวร"}
          isBusy={Boolean(busy)}
          isDanger
          onConfirm={remove}
          onClose={() => setConfirm(null)}
        >
          <p>
            “{saved.draft.title}” กับภาพที่อัปไว้จะถูกลบ และกู้คืนไม่ได้
            {saved.published && " ถ้าแค่ไม่อยากให้คนเห็น ใช้ “ซ่อนจากเว็บ” แทน"}
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}

interface ConfirmDialogProps {
  title: string;
  action: string;
  isBusy: boolean;
  isDanger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

function ConfirmDialog({
  title,
  action,
  isBusy,
  isDanger,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  return (
    <Dialog title={title} onClose={() => !isBusy && onClose()}>
      <div className="text-[15px] leading-[1.6] text-[#333333]">{children}</div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" size="lg" disabled={isBusy} onClick={onClose}>
          ยกเลิก
        </Button>
        <Button
          size="lg"
          className={cn(isDanger && "bg-[#B42318] hover:bg-[#9B1C1C]")}
          disabled={isBusy}
          onClick={onConfirm}
        >
          {action}
        </Button>
      </div>
    </Dialog>
  );
}
