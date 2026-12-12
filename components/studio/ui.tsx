"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import type { PortfolioStatus } from "@/lib/studio/types";
import { cn } from "@/lib/utils";

export const INPUT =
  "w-full rounded-[10px] border border-[#D5D5D5] bg-white px-3 py-2.5 text-[15px] text-black placeholder:text-[#767676] focus:border-black focus:outline-none focus:ring-1 focus:ring-black";

export const ICON_BUTTON =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-black transition-colors hover:bg-black/5 disabled:pointer-events-none disabled:opacity-30";

const STATUS: Record<PortfolioStatus, { label: string; className: string }> = {
  draft: { label: "ฉบับร่าง", className: "bg-[#F0F0F0] text-[#494949]" },
  live: { label: "อยู่บนเว็บ", className: "bg-[#E3F5E9] text-[#17653A]" },
  changed: { label: "มีแก้ไขที่ยังไม่เผยแพร่", className: "bg-[#FDF5E1] text-[#7A5210]" },
};

export function StatusBadge({ status }: { status: PortfolioStatus }) {
  const { label, className } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[12px] font-semibold",
        className
      )}
    >
      {label}
    </span>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
}

/** Wraps one input, so clicking the label focuses it. */
export function Field({ label, hint, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[14px] font-semibold text-black">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[13px] text-[#666666]">{hint}</span>}
    </label>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-[10px] bg-[#FDECEC] px-4 py-3 text-[14px] font-medium text-[#9B1C1C]"
    >
      {children}
    </p>
  );
}

interface DialogProps {
  title: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}

/** Modal built on <dialog>, which traps focus and closes on Escape by itself. */
export function Dialog({ title, onClose, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // React drops the autofocus attribute, so the close button would get focus instead.
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-24px)] w-[calc(100vw-24px)] max-w-[480px] overflow-y-auto overscroll-contain rounded-[20px] bg-white p-0 backdrop:bg-black/50",
        className
      )}
    >
      <div className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-[20px] font-bold leading-tight text-black">{title}</h2>
          <button
            type="button"
            className={cn(ICON_BUTTON, "-mr-2 -mt-1")}
            aria-label="ปิด"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
