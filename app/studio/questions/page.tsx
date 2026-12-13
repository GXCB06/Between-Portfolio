import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DeleteQuestion } from "@/components/studio/delete-question";
import { buttonVariants } from "@/components/ui/button";
import {
  QUESTION_KEEP_DAYS,
  QUESTION_OUTCOMES,
  type QuestionOutcome,
} from "@/lib/chat/types";
import { requireOwner } from "@/lib/studio/access";
import { countQuestions, listQuestions } from "@/lib/studio/store";
import { cn } from "@/lib/utils";

const PATH = "/studio/questions";
const PER_PAGE = 50;

const OUTCOMES: Record<QuestionOutcome, { label: string; className: string }> = {
  answered: { label: "ตอบแล้ว", className: "bg-[#E3F5E9] text-[#17653A]" },
  missing: { label: "ไม่มีข้อมูล", className: "bg-[#FDF5E1] text-[#7A5210]" },
  declined: { label: "ถูกตัวกรองกั้น", className: "bg-[#F0F0F0] text-[#494949]" },
  unfinished: { label: "ตอบไม่จบ", className: "bg-[#FDECEC] text-[#9B1C1C]" },
};

const timeFormat = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Bangkok",
});

function questionsHref(outcome: QuestionOutcome | null, page = 1): string {
  const params = new URLSearchParams();
  if (outcome) params.set("show", outcome);
  if (page > 1) params.set("page", String(page));
  return params.size > 0 ? `${PATH}?${params}` : PATH;
}

interface QuestionsPageProps {
  searchParams: Promise<{ show?: string | string[]; page?: string | string[] }>;
}

/** What visitors typed in the chat, so the owner can see which facts to add. */
export default async function QuestionsPage({ searchParams }: QuestionsPageProps) {
  await requireOwner();
  const { show, page } = await searchParams;
  const outcome = QUESTION_OUTCOMES.find((item) => item === show) ?? null;

  const counts = await countQuestions();
  const total = QUESTION_OUTCOMES.reduce((sum, item) => sum + (counts[item] ?? 0), 0);
  const shown = outcome ? (counts[outcome] ?? 0) : total;
  const pageCount = Math.max(1, Math.ceil(shown / PER_PAGE));
  const wanted = Number(page);
  const current = Number.isInteger(wanted) ? Math.min(Math.max(wanted, 1), pageCount) : 1;
  const questions = await listQuestions(outcome, PER_PAGE, (current - 1) * PER_PAGE);

  return (
    <main id="main-content" className="mx-auto max-w-[860px] px-5 pb-24 pt-8 sm:px-8 md:pt-12">
      <Link
        href="/studio"
        className="-ml-2 inline-flex h-11 items-center gap-2 rounded-full px-2 text-[14px] font-semibold text-black hover:opacity-70"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        พอร์ตของฉัน
      </Link>
      <h1 className="mt-4 text-[32px] font-bold leading-tight tracking-[-0.01em] text-black md:text-[40px]">
        คำถามที่เข้ามา
      </h1>
      <p className="mt-3 text-[15px] leading-[1.6] text-[#494949]">
        คำถามที่คนพิมพ์ถามในหน้าแชท ไม่รวมคำถามสำเร็จรูป แต่ละข้อจะถูกลบเองหลัง{" "}
        {QUESTION_KEEP_DAYS} วัน
      </p>

      <nav aria-label="กรองคำถาม" className="mt-6 flex flex-wrap gap-2">
        {[null, ...QUESTION_OUTCOMES].map((item) => (
          <Link
            key={item ?? "all"}
            href={questionsHref(item)}
            aria-current={item === outcome ? "page" : undefined}
            className={cn(
              "inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold",
              item === outcome
                ? "border-black bg-black text-white"
                : "border-[#D1D1D1] text-black hover:bg-[#F5F5F5]"
            )}
          >
            {item ? OUTCOMES[item].label : "ทั้งหมด"}
            <span className="font-medium tabular-nums">{item ? (counts[item] ?? 0) : total}</span>
          </Link>
        ))}
      </nav>

      {outcome === "missing" && shown > 0 && (
        <p className="mt-6 text-[14px] leading-[1.6] text-[#494949]">
          AI ไม่พบคำตอบในพอร์ต ถ้าอยากให้ตอบได้ ให้เปิดเล่มที่เกี่ยวข้อง แล้วเพิ่มข้อมูลในช่อง “เนื้อหาหน้านี้” ของแต่ละหน้า
        </p>
      )}

      {questions.length > 0 ? (
        <ul className="mt-6 divide-y divide-[#ECECEC] border-y border-[#ECECEC]">
          {questions.map(({ id, question, outcome: result, askedAt }) => (
            <li key={id} className="flex flex-wrap items-center gap-x-3 py-3">
              <div className="min-w-0 flex-1 py-1">
                <p className="text-[16px] leading-[1.5] text-black [overflow-wrap:anywhere]">
                  {question}
                </p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-[#666666]">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[12px] font-semibold",
                      OUTCOMES[result].className
                    )}
                  >
                    {OUTCOMES[result].label}
                  </span>
                  <time dateTime={askedAt}>{timeFormat.format(new Date(askedAt))}</time>
                </p>
              </div>
              <DeleteQuestion id={id} question={question} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-[20px] bg-[#F7F7F7] px-6 py-14 text-center text-[16px] text-[#494949]">
          {total === 0 ? "ยังไม่มีใครพิมพ์ถาม" : "ไม่มีคำถามในกลุ่มนี้"}
        </p>
      )}

      {pageCount > 1 && (
        <nav aria-label="หน้าของรายการ" className="mt-6 flex items-center justify-between gap-4">
          {current > 1 ? (
            <Link
              href={questionsHref(outcome, current - 1)}
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              ใหม่กว่า
            </Link>
          ) : (
            <span />
          )}
          <span className="text-[14px] tabular-nums text-[#666666]">
            {current} / {pageCount}
          </span>
          {current < pageCount ? (
            <Link
              href={questionsHref(outcome, current + 1)}
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              เก่ากว่า
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
}
