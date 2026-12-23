"use client";
import { useReportError } from "@/lib/posthog/useReportError";
import { ErrorCard } from "@/components/ui/States";

export default function ProfileError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useReportError(error);
  return (
    <div className="mx-auto max-w-[1040px] py-8">
      <ErrorCard message="Profile failed to load. Your stats, solves, and approaches are safe." onRetry={reset} />
    </div>
  );
}
