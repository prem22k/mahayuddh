"use client";
import { sheetCls, sheetPad } from "@/components/ui/Paper";
import { ErrorCard } from "@/components/ui/States";
import { useReportError } from "@/lib/posthog/useReportError";

export default function SuggestionsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useReportError(error);
  return (
    <div className={`mx-auto max-w-[1040px] ${sheetCls} ${sheetPad}`}>
      <ErrorCard message="Challenges couldn't load. Your pending challenges are safe." onRetry={reset} />
    </div>
  );
}
