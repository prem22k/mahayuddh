"use client";
import { ErrorCard } from "@/components/ui/States";
import { useReportError } from "@/lib/posthog/useReportError";

export default function PracticeError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useReportError(error);
  return (
    <div className="mx-auto max-w-[1040px]">
      <ErrorCard message="Practice didn't load. Your solves and notes are safe." onRetry={reset} />
    </div>
  );
}
