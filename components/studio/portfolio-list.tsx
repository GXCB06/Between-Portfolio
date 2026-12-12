"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImageIcon } from "lucide-react";
import { movePortfolioAction } from "@/app/studio/actions";
import { ErrorMessage, ICON_BUTTON, StatusBadge } from "@/components/studio/ui";
import type { StudioPortfolio } from "@/lib/studio/types";

const dateFormat = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Bangkok",
});

export function PortfolioList({ portfolios }: { portfolios: StudioPortfolio[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const move = (slug: string, direction: "up" | "down") => {
    setError(null);
    startTransition(async () => {
      const result = await movePortfolioAction(slug, direction);
      if (!result.ok) setError(result.error);
      router.refresh();
    });
  };

  return (
    <>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <ul className="divide-y divide-[#ECECEC] border-y border-[#ECECEC]">
        {portfolios.map(({ slug, draft, status, updatedAt }, index) => (
          <li key={slug} className="flex items-center gap-1 py-3 sm:gap-2">
            <Link
              href={`/studio/${slug}`}
              className="flex min-w-0 flex-1 items-center gap-4 rounded-[10px] p-2 hover:bg-[#F7F7F7]"
            >
              <span className="relative flex aspect-[1414/2000] w-14 shrink-0 items-center justify-center overflow-hidden rounded-[4px] bg-[#F2F2F2] ring-1 ring-black/10">
                {draft.pages[0] ? (
                  <Image src={draft.pages[0].image} alt="" fill sizes="56px" className="object-cover" />
                ) : (
                  <ImageIcon className="h-5 w-5 text-[#767676]" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[17px] font-semibold text-black">
                  {draft.title}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-[#666666]">
                  <StatusBadge status={status} />
                  <span>{draft.pages.length} หน้า</span>
                  <span>แก้ล่าสุด {dateFormat.format(new Date(updatedAt))}</span>
                </span>
              </span>
            </Link>
            <div className="flex flex-col sm:flex-row">
              <button
                type="button"
                className={ICON_BUTTON}
                aria-label={`เลื่อน ${draft.title} ขึ้น`}
                disabled={isPending || index === 0}
                onClick={() => move(slug, "up")}
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                className={ICON_BUTTON}
                aria-label={`เลื่อน ${draft.title} ลง`}
                disabled={isPending || index === portfolios.length - 1}
                onClick={() => move(slug, "down")}
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
