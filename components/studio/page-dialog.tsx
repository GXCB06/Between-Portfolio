"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { Dialog, ErrorMessage, Field, ICON_BUTTON, INPUT } from "@/components/studio/ui";
import { uploadImage } from "@/components/studio/upload";
import { Button } from "@/components/ui/button";
import type { PageLink, PortfolioPage } from "@/lib/portfolio-types";
import { MAX_LINKS, NOTES_MAX } from "@/lib/studio/types";

interface PageDialogProps {
  slug: string;
  page: PortfolioPage;
  number: number;
  count: number;
  /** Section names already used in this portfolio, offered while typing. */
  sections: string[];
  onChange: (change: Partial<PortfolioPage>) => void;
  onGoTo: (number: number) => void;
  onDelete: () => void;
  onClose: () => void;
}

export function PageDialog({
  slug,
  page,
  number,
  count,
  sections,
  onChange,
  onGoTo,
  onDelete,
  onClose,
}: PageDialogProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [isReplacing, setIsReplacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const links = page.links ?? [];

  const setLink = (index: number, change: Partial<PageLink>) =>
    onChange({ links: links.map((link, i) => (i === index ? { ...link, ...change } : link)) });

  const replaceImage = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setIsReplacing(true);
    try {
      onChange({ image: await uploadImage(slug, file) });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "อัปไม่สำเร็จ");
    } finally {
      setIsReplacing(false);
    }
  };

  return (
    <Dialog title={`หน้า ${number} จาก ${count}`} onClose={onClose} className="max-w-[960px]">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <div>
          <div className="relative mx-auto aspect-[1414/2000] max-h-[70dvh] max-w-full overflow-hidden rounded-[6px] bg-[#F2F2F2] ring-1 ring-black/10">
            <Image
              key={page.image}
              src={page.image}
              alt={`ภาพหน้า ${number}`}
              fill
              sizes="(max-width: 767px) 90vw, 560px"
              className="object-contain"
            />
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              className={ICON_BUTTON}
              aria-label="หน้าก่อน"
              disabled={number === 1 || isReplacing}
              onClick={() => onGoTo(number - 1)}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <Button
              type="button"
              variant="secondary"
              disabled={isReplacing}
              onClick={() => fileRef.current?.click()}
            >
              {isReplacing ? "กำลังอัป…" : "เปลี่ยนภาพ"}
            </Button>
            <button
              type="button"
              className={ICON_BUTTON}
              aria-label="หน้าถัดไป"
              disabled={number === count || isReplacing}
              onClick={() => onGoTo(number + 1)}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(event) => {
                replaceImage(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </div>
        </div>

        <div className="space-y-5">
          {error && <ErrorMessage>{error}</ErrorMessage>}
          <Field label="ชื่อหน้า">
            <input
              className={INPUT}
              value={page.title}
              onChange={(event) => onChange({ title: event.target.value })}
              placeholder={`Page ${number}`}
              maxLength={120}
            />
          </Field>
          <Field label="หมวด">
            <input
              className={INPUT}
              value={page.section}
              onChange={(event) => onChange({ section: event.target.value })}
              placeholder="Projects"
              maxLength={80}
              list="studio-sections"
            />
          </Field>
          <datalist id="studio-sections">
            {sections.map((section) => (
              <option key={section} value={section} />
            ))}
          </datalist>

          <Field label="เนื้อหาหน้านี้ (ให้ AI ใช้ตอบในแชท)">
            <textarea
              className={`${INPUT} h-32 resize-y py-2.5 leading-[1.5]`}
              value={page.notes ?? ""}
              onChange={(event) => onChange({ notes: event.target.value })}
              placeholder="ทำอะไร เมื่อไร รับหน้าที่อะไร ได้เรียนรู้อะไร ไม่ต้องใส่ข้อมูลส่วนตัว"
              maxLength={NOTES_MAX}
            />
          </Field>

          <label className="flex cursor-pointer items-center gap-3 py-1 text-[15px] font-medium text-black">
            <input
              type="checkbox"
              className="h-5 w-5 accent-black"
              checked={page.featured !== undefined}
              onChange={(event) =>
                // The time puts newly picked pages after the ones already there.
                onChange({ featured: event.target.checked ? Date.now() : undefined })
              }
            />
            โชว์ในแท็บ Portfolio หน้าแรก
          </label>

          <fieldset>
            <legend className="text-[14px] font-semibold text-black">ปุ่มลิงก์</legend>
            <p className="mt-1 text-[13px] text-[#666666]">
              คนดูบนมือถือสแกน QR ในภาพไม่ได้ ใส่ลิงก์ให้กดแทน
            </p>
            <ul className="mt-3 space-y-3">
              {links.map((link, index) => (
                <li key={index} className="flex items-start gap-1 rounded-[12px] bg-[#F7F7F7] p-3">
                  <div className="min-w-0 flex-1 space-y-2">
                    <input
                      className={INPUT}
                      aria-label={`ชื่อปุ่มลิงก์ ${index + 1}`}
                      value={link.label}
                      onChange={(event) => setLink(index, { label: event.target.value })}
                      placeholder="Watch the video"
                      maxLength={60}
                    />
                    <input
                      className={INPUT}
                      aria-label={`ที่อยู่เว็บของลิงก์ ${index + 1}`}
                      type="url"
                      value={link.href}
                      onChange={(event) => setLink(index, { href: event.target.value })}
                      placeholder="https://"
                    />
                  </div>
                  <button
                    type="button"
                    className={ICON_BUTTON}
                    aria-label={`ลบลิงก์ ${index + 1}`}
                    onClick={() => onChange({ links: links.filter((_, i) => i !== index) })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            {links.length < MAX_LINKS && (
              <Button
                type="button"
                variant="ghost"
                className="mt-2 -ml-3 px-3"
                onClick={() => onChange({ links: [...links, { label: "", href: "" }] })}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                เพิ่มลิงก์
              </Button>
            )}
          </fieldset>

          <div className="flex flex-wrap justify-between gap-2 border-t border-[#ECECEC] pt-5">
            <Button
              type="button"
              variant="ghost"
              className="-ml-3 px-3 text-[#9B1C1C]"
              disabled={isReplacing}
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              ลบหน้านี้
            </Button>
            <Button type="button" onClick={onClose} disabled={isReplacing}>
              เสร็จ
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
