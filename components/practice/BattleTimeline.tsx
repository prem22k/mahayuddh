"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/lib/format";
import { fmtDelta } from "@/components/practice/LatestResultCard";
import { ruled } from "@/components/ui/Paper";
import { EmptyState } from "@/components/ui/States";
import type { Battle, ProblemEvent, ProblemEventKind } from "@/types/database";

type Tone = "verified" | "error" | "neutral";

const KIND_LABEL: Record<ProblemEventKind, { label: string; tone: Tone }> = {
  solved: { label: "Solved", tone: "verified" },
  attempted: { label: "Tried", tone: "neutral" },
  explained: { label: "Wrote it up", tone: "neutral" },
  revisited: { label: "Solved again", tone: "verified" },
  challenge_completed: { label: "Finished a challenge", tone: "verified" },
  failed: { label: "Didn't solve it", tone: "error" },
  stuck: { label: "Got stuck", tone: "neutral" },
};

const TONE_CLS: Record<Tone, string> = {
  verified: "text-verified",
  error: "text-error",
  neutral: "text-text-primary",
};

/** Kinds where "how was this recorded" is a meaningful question. */
const EVIDENCE_KINDS = new Set<ProblemEventKind>([
  "solved",
  "revisited",
  "challenge_completed",
  "failed",
  "attempted",
]);

interface Entry {
  id: string;
  label: string;
  tone: Tone;
  at: string;
  durationSec: number | null;
  /** null when evidence does not apply to this kind of entry. */
  leetcode: boolean | null;
  solve: boolean;
  /** Your own scratchpad note on a failed battle. */
  note: string | null;
}

function fmtWhen(iso: string): string {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * "Your battles": battles and logged events merged into one newest-first
 * timeline. An event that belongs to a listed battle is shown once, as the
 * battle. Deltas compare each solve with the solve before it.
 */
export function BattleTimeline({
  battles,
  timeline,
}: {
  battles: Battle[];
  timeline: ProblemEvent[];
}) {
  const battleIds = new Set(battles.map((b) => b.id));
  const entries: Entry[] = [
    ...battles.map((b): Entry => {
      const kind: ProblemEventKind | null =
        b.outcome === "solved" ? "solved" : b.outcome === "failed" ? "failed" : null;
      return {
        id: b.id,
        label: kind ? KIND_LABEL[kind].label : b.outcome === "in_progress" ? "In progress" : "Left unfinished",
        tone: kind ? KIND_LABEL[kind].tone : "neutral",
        at: b.ended_at ?? b.started_at,
        durationSec: b.duration_sec,
        leetcode: b.evidence === "leetcode",
        solve: b.outcome === "solved",
        note: b.outcome === "failed" ? b.scratchpad_md?.trim() || null : null,
      };
    }),
    ...timeline
      .filter((ev) => !(ev.battle_id && battleIds.has(ev.battle_id)))
      .map((ev): Entry => {
        const k = KIND_LABEL[ev.kind];
        const source = (ev.metadata as { source?: string })?.source;
        return {
          id: ev.id,
          label: k.label,
          tone: k.tone,
          at: ev.created_at,
          durationSec: ev.duration_sec,
          leetcode: EVIDENCE_KINDS.has(ev.kind) ? source === "leetcode" : null,
          solve: ev.kind === "solved" || ev.kind === "revisited" || ev.kind === "challenge_completed",
          note: null,
        };
      }),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  // Each timed solve against the timed solve immediately before it.
  const beat = new Map<string, number>();
  const timed = entries.filter((e) => e.solve && e.durationSec != null);
  for (let i = 0; i < timed.length - 1; i++) {
    const cur = timed[i].durationSec as number;
    const prev = timed[i + 1].durationSec as number;
    if (cur < prev) beat.set(timed[i].id, prev - cur);
  }

  if (entries.length === 0) {
    return (
      <EmptyState heading="No tries yet" body="Start the timer above. Every try and solve shows up here, newest first." />
    );
  }

  return (
    <ol className={ruled}>
      {entries.map((e) => {
        const time = formatDuration(e.durationSec);
        const delta = beat.get(e.id);
        const lines = (e.note ?? "").split("\n").filter((l) => l.trim());
        return (
          <li key={e.id} className="py-3.5">
            <div className="flex items-baseline justify-between gap-4">
              <span className={cn("text-[15px] font-semibold leading-6", TONE_CLS[e.tone])}>{e.label}</span>
              {time && <span className="text-[15px] font-semibold leading-6 text-text-primary tnum">{time}</span>}
            </div>
            <p className="text-sm text-text-secondary">
              <time dateTime={e.at}>{fmtWhen(e.at)}</time>
              {e.leetcode === true && ", checked with LeetCode"}
              {e.leetcode === false && ", self-reported"}
              {delta != null && <span className="text-verified tnum">, {fmtDelta(delta)} faster than the one before</span>}
            </p>
            {lines.length > 0 && (
              <p className="mt-1 line-clamp-3 break-words text-sm text-text-primary">Your note: {lines.join(" ")}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
