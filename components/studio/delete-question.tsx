"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteQuestionAction } from "@/app/studio/actions";
import { ErrorMessage, ICON_BUTTON } from "@/components/studio/ui";

export function DeleteQuestion({ id, question }: { id: number; question: string }) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const remove = () => {
    if (!window.confirm("ลบคำถามนี้ถาวรไหม")) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteQuestionAction(id);
      if (!result.ok) setError(result.error);
    });
  };

  return (
    <>
      <button
        type="button"
        className={ICON_BUTTON}
        aria-label={`ลบคำถาม: ${question}`}
        disabled={isPending}
        onClick={remove}
      >
        <Trash2 className="h-4 w-4" />
      </button>
      {error && (
        <div className="w-full">
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      )}
    </>
  );
}
