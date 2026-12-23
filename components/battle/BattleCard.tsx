"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ErrorCard } from "@/components/ui/States";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/analytics";
import { useSolving } from "@/components/providers/SolvingProvider";
import { useCachedQuery } from "@/lib/cache/query";
import { getActiveSquadMembers } from "@/lib/data/squads";
import {
  BattleCardCore,
  BattleCardFull,
  BattleCardPublic,
  formatDuration,
} from "@/lib/battleCard";

type Card = BattleCardCore | BattleCardFull | BattleCardPublic;

const NO_SQUAD_MEMBERS: { id: string; username: string }[] = [];

function isFull(card: Card): card is BattleCardFull {
  return "ownerId" in card;
}

function isPublic(card: Card): card is BattleCardPublic {
  return "hasSharedApproach" in card;
}

const actionCls =
  "inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";

/**
 * BATTLE CARD (Step 16, Bible §7).
 *
 * The canonical artifact for one solve. Restrained vocabulary on purpose — no
 * XP, no tiers, no confetti here (§Principle 8). Every action is wired; the
 * plan explicitly forbids dead ends.
 */
export function BattleCard({
  battleId,
  onCompareAvailable,
}: {
  battleId: string;
  /** Show "Compare approaches" only when the problem actually has ≥2. */
  onCompareAvailable?: boolean;
}) {
  const router = useRouter();
  const { startSolving } = useSolving();
  const [copied, setCopied] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [target, setTarget] = useState("");

  const cardQuery = useCachedQuery(
    battleId ? ["battle-card", battleId] : null,
    async () => {
      const res = await fetch(`/api/battle-cards/${battleId}`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Couldn't load this card.");
      return json.card as Card;
    }
  );
  const card = cardQuery.data ?? null;
  const loading = cardQuery.isLoading;
  const error = cardQuery.error
    ? cardQuery.error instanceof Error
      ? cardQuery.error.message
      : "Couldn't load this card."
    : null;

  // Squad members are the only people you can challenge from a card: the
  // challenge flow is deliberately not a global user directory (§61).
  const squadMembersQuery = useCachedQuery(
    challengeOpen ? ["active-squad-members"] : null,
    getActiveSquadMembers
  );
  const squadMembers = squadMembersQuery.data ?? NO_SQUAD_MEMBERS;
  const squadError = squadMembersQuery.error
    ? "Couldn't load your squad. Join one to challenge someone."
    : null;

  useEffect(() => {
    if (squadMembers.length > 0 && !target) {
      setTarget(squadMembers[0].id);
    }
  }, [squadMembers, target]);

  const openChallenge = () => {
    setChallengeOpen(true);
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-2 pt-4" aria-hidden>
        <div className="skeleton h-6 w-48 rounded-xs" />
        <div className="skeleton h-4 w-64 max-w-full rounded-xs" />
        <div className="skeleton h-10 w-56 max-w-full rounded-xs" />
      </div>
    );
  }

  if (error && !card) {
    return <ErrorCard message={error} onRetry={() => void cardQuery.refresh()} />;
  }

  if (!card) {
    return null;
  }

  const solvedLabel = card.solvedSec != null ? formatDuration(card.solvedSec) : null;
  const prevLabel = card.previousBestSec != null ? formatDuration(card.previousBestSec) : null;
  const failed = "outcome" in card && card.outcome === "failed";
  const approachId = isFull(card) ? card.approachId : null;
  const hasApproach = isFull(card)
    ? Boolean(card.approachExcerpt)
    : isPublic(card)
      ? card.hasSharedApproach
      : false;

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/b/${battleId}` : `/b/${battleId}`;

  const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  const facts = [
    n(card.stats.attempts, "try", "tries"),
    card.stats.revisits > 0 ? n(card.stats.revisits, "solved again", "solved again") : null,
    card.stats.challengesSent > 0 ? n(card.stats.challengesSent, "challenge sent", "challenges sent") : null,
    card.stats.friendsCompleted > 0 ? n(card.stats.friendsCompleted, "friend finished it", "friends finished it") : null,
    card.evidence === "leetcode" ? "checked with LeetCode" : "self-reported",
  ].filter(Boolean);

  return (
    <section aria-label="Share this result" className="flex flex-col gap-3 pt-4">
      <div>
        <h3 className="type-title text-text-primary">Share this result</h3>
        <p className="text-[15px] leading-6 text-text-secondary tnum">
          {failed
            ? "Not solved."
            : [
                solvedLabel ? `Solved in ${solvedLabel}.` : "Solved.",
                prevLabel ? `Previous best ${prevLabel}.` : "First timed solve.",
                card.isPersonalRecord ? "A personal best." : "",
              ].join(" ")}{" "}
          {facts.join(", ")}.
          {/* Honest provenance: solved is not the same as understood (§44). */}
          {isFull(card) && card.evidence === "none" && " Neither one proves you understood it."}
        </p>
        {isFull(card) && card.approachExcerpt && (
          <p className="mt-1 break-words text-[15px] leading-6 text-text-primary">Your write-up: {card.approachExcerpt}</p>
        )}
      </div>

      {/* ── Actions. Every one wired (Principle 9). ── */}
      <div className="flex flex-wrap items-center gap-x-5">
        <button
          type="button"
          onClick={async () => {
            if (!(await copyText(shareUrl))) return;
            track("share_clicked", { artifact: "battle", battle_id: battleId });
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className={actionCls}
        >
          {copied ? "Link copied" : "Copy share link"}
        </button>
        <button type="button" onClick={openChallenge} className={actionCls}>
          Challenge someone
        </button>
        <button
          type="button"
          onClick={() =>
            startSolving({
              id: 1,
              title: card.title,
              slug: card.problemSlug,
              difficulty: card.difficulty ?? "Medium",
              category: card.pattern ?? "Practice",
            })
          }
          className={actionCls}
        >
          {failed ? "Try again" : "Solve it again"}
        </button>
        {hasApproach && approachId ? (
          <Link href={`/approach/${approachId}`} className={actionCls}>
            {isFull(card) ? "Read your write-up" : "Read the write-up"}
          </Link>
        ) : (
          <Link href={`/practice/${card.problemSlug}?tab=writeup`} className={actionCls}>
            Add a write-up
          </Link>
        )}
        {onCompareAvailable && (
          <Link href={`/practice/${card.problemSlug}/compare`} className={actionCls}>
            Compare squad write-ups
          </Link>
        )}
      </div>

      {challengeOpen && squadError && squadMembers.length === 0 && (
        <p role="alert" className="text-sm text-error">
          {squadError}
        </p>
      )}
      {/* Challenge picker. Squad members only — no global user search (§61). */}
      {squadMembers.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-text-secondary">Challenge</span>
          <select
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            aria-label="Squad member to challenge"
            className="h-11 rounded-md border border-hairline-strong bg-well px-2.5 text-sm text-text-primary"
          >
            {squadMembers.map((m) => (
              <option key={m.id} value={m.id}>
                @{m.username}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const secs = card.solvedSec;
              const params = new URLSearchParams({
                problem: card.problemSlug,
                title: card.title,
                difficulty: card.difficulty ?? "Medium",
                to: target,
              });
              if (secs != null) params.set("time", String(secs));
              router.push(`/challenges?${params.toString()}`);
            }}
            className="inline-flex h-11 items-center rounded-md bg-surface-overlay px-4 text-sm font-medium text-text-primary transition-colors hover:bg-surface-hover"
          >
            Send the challenge
          </button>
        </div>
      )}
    </section>
  );
}
