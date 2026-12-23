"use client";
import { ErrorCard } from "@/components/ui/States";
import { useReportError } from "@/lib/posthog/useReportError";

export default function NotebookError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useReportError(error);
  return (
    <div className="mx-auto max-w-[1040px] py-6">
      <ErrorCard message="Couldn't load your notebook. Your notes are still saved." onRetry={reset} />
    </div>
  );
}
