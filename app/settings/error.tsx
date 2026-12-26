"use client";
import { useReportError } from "@/lib/posthog/useReportError";
import { ErrorCard } from "@/components/ui/States";

export default function SettingsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useReportError(error);
  return (
    <div className="mx-auto max-w-[1040px] py-8">
      <ErrorCard message="Settings didn't load. Nothing you saved is lost." onRetry={reset} />
    </div>
  );
}
