"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { createPortfolioAction } from "@/app/studio/actions";
import { Dialog, ErrorMessage, Field, INPUT } from "@/components/studio/ui";
import { Button } from "@/components/ui/button";
import { SLUG_MAX } from "@/lib/studio/types";

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, SLUG_MAX)
    .replace(/^-+|-+$/g, "");
}

export function NewPortfolio() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="lg" onClick={() => setIsOpen(true)}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        เพิ่มพอร์ต
      </Button>
      {isOpen && <NewPortfolioDialog onClose={() => setIsOpen(false)} />}
    </>
  );
}

function NewPortfolioDialog({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [period, setPeriod] = useState("");
  /** null: follow the title until the owner types a link of their own. */
  const [customSlug, setCustomSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const slug = customSlug ?? toSlug(title);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createPortfolioAction({ title, period, slug: toSlug(slug) });
      if (result && !result.ok) setError(result.error);
    });
  };

  return (
    <Dialog title="เพิ่มพอร์ต" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="ชื่อเล่ม">
          <input
            className={INPUT}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="CU109, 3rd semester"
            data-autofocus
            maxLength={100}
            required
          />
        </Field>
        <Field label="ช่วงเวลา">
          <input
            className={INPUT}
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            placeholder="2026"
            maxLength={40}
          />
        </Field>
        <Field label="ลิงก์" hint={`/portfolio/${toSlug(slug) || "…"} เปลี่ยนภายหลังไม่ได้`}>
          <input
            className={INPUT}
            value={slug}
            onChange={(event) => setCustomSlug(event.target.value)}
            placeholder="cu109-sem-3"
            maxLength={SLUG_MAX}
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        </Field>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" size="lg" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button type="submit" size="lg" disabled={isPending || !toSlug(slug)}>
            {isPending ? "กำลังสร้าง…" : "สร้าง"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
