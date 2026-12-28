"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { chainState } from "@/lib/chains";
import { ruled } from "@/components/ui/Paper";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import type { Suggestion } from "@/types/database";
import { challengeStatus, fmtClock, fmtDelta } from "./challengeFormat";

/** Where a challenge stands, in plain words (Open / Solved / Expired…). */
export function ChallengeStatusChip({
  item,
  className,
}: {
  item: Pick<Suggestion, "status" | "deadline_at" | "accepted_at">;
  className?: string;
}) {
  const s = challengeStatus(item);
  return (
    <span
      className={cn(
        "shrink-0 text-sm font-semibold leading-5",
        s.key === "solved" ? "text-verified" : "text-text-secondary",
        className
      )}
    >
      {s.label}
    </span>
  );
}

type NodeTone = "origin" | "solved" | "passed" | "current" | "ended";

interface ChainNode {
  key: string;
  name: string;
  /** Whose page the name opens; null for you and for a missing name. */
  username: string | null;
  caption: string;
  tone: NodeTone;
  /** Measured time this person set (their sender time when passing it on). */
  sec: number | null;
}

/**
 * People in a challenge chain, oldest first: the originator, then each
 * recipient. Times come only from `sender_time_sec` — what each person set
 * when they sent or passed it on — so a node without one shows no time.
 */
export function buildChainNodes(chain: Suggestion[], viewerId?: string | null): ChainNode[] {
  if (chain.length === 0) return [];
  const root = chain[0];
  const nodes: ChainNode[] = [
    {
      key: `origin-${root.id}`,
      name: root.from_user === viewerId ? "You" : root.from_profile?.username ? `@${root.from_profile.username}` : "Member",
      username: root.from_user === viewerId ? null : root.from_profile?.username ?? null,
      caption: fmtClock(root.sender_time_sec) ? `Solved ${fmtClock(root.sender_time_sec)}` : "Started it",
      tone: "origin",
      sec: root.sender_time_sec,
    },
  ];
  chain.forEach((hop, i) => {
    const next = chain[i + 1];
    const state = chainState(hop);
    const isLeaf = i === chain.length - 1;
    const sec = next?.sender_time_sec ?? null;
    let tone: NodeTone;
    let caption: string;
    if (state === "completed") {
      tone = "solved";
      caption = fmtClock(sec) ?? "Solved";
    } else if (state === "broken" || state === "timed_out") {
      tone = "ended";
      caption = state === "broken" ? "Declined" : "Expired";
    } else if (isLeaf) {
      tone = "current";
      caption = fmtClock(hop.sender_time_sec) ? `To beat ${fmtClock(hop.sender_time_sec)}` : "Up now";
    } else {
      tone = "passed";
      caption = fmtClock(sec) ?? "Passed on";
    }
    nodes.push({
      key: `hop-${hop.id}`,
      name: hop.to_user === viewerId ? "You" : hop.to_profile?.username ? `@${hop.to_profile.username}` : "Member",
      username: hop.to_user === viewerId ? null : hop.to_profile?.username ?? null,
      caption,
      tone,
      sec,
    });
  });
  return nodes;
}

/** `@prem → @rahul → You` for chain headers. */
export function chainNames(chain: Suggestion[], viewerId?: string | null): string {
  return buildChainNodes(chain, viewerId)
    .map((n) => n.name)
    .join(" → ");
}

/** The turns of a passed-on challenge, oldest first, as a ruled list. */
export function ChainTrack({
  chain,
  viewerId,
  className,
}: {
  chain: Suggestion[];
  viewerId?: string | null;
  /** `compact` sits inside a challenge row, `full` on /c/[id]; both draw the same list. */
  variant?: "compact" | "full";
  className?: string;
}) {
  const nodes = buildChainNodes(chain, viewerId);
  if (nodes.length < 2) return null;

  return (
    <ol aria-label="Who had this challenge, in order" className={cn(ruled, className)}>
      {nodes.map((n, i) => {
        const prev = nodes[i - 1];
        const gap = prev && prev.sec != null && n.sec != null ? fmtDelta(n.sec - prev.sec) : null;
        return (
          <li key={n.key} className="flex items-baseline gap-3 py-2 text-sm leading-5">
            <span className="w-4 shrink-0 text-text-secondary tnum">{i + 1}</span>
            <span className={cn("min-w-0 flex-1 text-text-primary", n.tone === "current" && "font-semibold")}>
              <PersonLink username={n.username} className={cn(tallName, "flex w-fit max-w-full")}>
                <span className="truncate">{n.name}</span>
              </PersonLink>
            </span>
            <span className="shrink-0 text-right text-text-secondary tnum">
              {n.caption}
              {gap && ` (${gap})`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
