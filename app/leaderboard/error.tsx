"use client";
import { sheetCls, sheetPad } from "@/components/ui/Paper";
import { ErrorCard } from "@/components/ui/States";
import { useReportError } from "@/lib/posthog/useReportError";

export default function LeaderboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useReportError(error);
  return (
    <div className={`mx-auto max-w-[1040px] ${sheetCls} ${sheetPad}`}>
      <ErrorCard message="The leaderboard couldn't load. Your solves are safe." onRetry={reset} />
    </div>
  );
}
