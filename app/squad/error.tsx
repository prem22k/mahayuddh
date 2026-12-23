"use client";
import { useReportError } from "@/lib/posthog/useReportError";
import { ErrorCard } from "@/components/ui/States";

export default function SquadError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useReportError(error);
  return (
    <div className="mx-auto max-w-[1040px]">
      <ErrorCard message="Couldn't load your squad. Your squad, streak and goals are safe." onRetry={reset} />
    </div>
  );
}
