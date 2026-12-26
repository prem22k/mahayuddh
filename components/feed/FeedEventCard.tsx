"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Ellipsis } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { blockUser, reportFeedEvent, type RankedFeedEvent } from "@/lib/data/feed";
import { dataErrorMessage } from "@/lib/data/errors";
import { getSquadMates } from "@/lib/data/squads";
import { useCachedQuery } from "@/lib/cache/query";
import { FEED_ACTIONS, actionabilityLabel, solveEvidence } from "@/lib/feedPolicy";
import { LEVEL_LABEL } from "@/lib/stuckLadder";
import { shownSolveSec, titleFromSlug } from "@/lib/format";
import { track } from "@/lib/analytics";
import type { StuckLevel } from "@/types/database";

/** Catalog facts for a slug, looked up once per page of events. */
export interface ProblemMeta {
  title: string;
  number: string | null;
  difficulty: string | null;
}

const TYPE_LABEL: Record<string, string> = {
  solve: "solved",
  solved: "solved",
  challenge: "challenged",
  complete: "completed",
  completed: "completed",
  squad_milestone: "squad",
  stuck: "stuck",
  teach: "taught",
  resource: "shared",
  contest: "contest",
  improve: "improved",
  suggested: "suggested",
  streak: "streak",
  discuss: "discussed",
};

export function timeAgo(iso: string): string {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function fmtClock(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function metaNumber(ev: RankedFeedEvent, key: string): number | null {
  const v = ev.metadata?.[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

function metaDuration(ev: RankedFeedEvent): number | null {
  return shownSolveSec(metaNumber(ev, "duration_sec"));
}

function metaPattern(ev: RankedFeedEvent): string | null {
  const v = ev.metadata?.pattern;
  return typeof v === "string" && v.length > 0 ? v : null;
}

function metaVerified(ev: RankedFeedEvent): boolean | null {
  return solveEvidence(ev.metadata);
}

/** Optional one-line note the author added in the composer. Old rows have none. */
function metaCaption(ev: RankedFeedEvent): string | null {
  const v = ev.metadata?.caption;
  return typeof v === "string" && v.trim().length > 0 ? v.trim().slice(0, 280) : null;
}

function metaLevel(ev: RankedFeedEvent): StuckLevel | null {
  const v = ev.metadata?.level;
  return typeof v === "string" && v in LEVEL_LABEL ? (v as StuckLevel) : null;
}

function isSolve(ev: RankedFeedEvent) {
  return ev.event_type === "solve" || ev.event_type === "solved";
}

/** A LeetCode sync's summary row: older solves it found, counted, not listed. */
function importCount(ev: RankedFeedEvent): number | null {
  if (ev.object_type !== "import") return null;
  const n = metaNumber(ev, "count");
  return n != null && n > 0 ? n : null;
}

const solvesLabel = (n: number) => `${n} ${n === 1 ? "solve" : "solves"}`;

/** Plain-text sentence for the row; the visible headline is the styled version of it. */
export function describe(ev: RankedFeedEvent, meta?: ProblemMeta): string {
  const who = ev.actor?.username ? `@${ev.actor.username}` : "Someone";
  const title = ev.problem_title || meta?.title || null;
  switch (ev.event_type) {
    case "solve":
    case "solved": {
      const imported = importCount(ev);
      if (imported != null) return `${who} synced ${solvesLabel(imported)} from LeetCode`;
      const t = metaDuration(ev);
      return `${who} solved ${title || "a problem"}${t != null ? ` in ${fmtClock(t)}` : ""}`;
    }
    case "challenge":
      return `${who} sent a challenge${title ? `: ${title}` : ""}`;
    case "complete":
    case "completed":
      return `${who} completed a challenge${title ? `: ${title}` : ""}`;
    case "teach":
      return `${who} explained ${title || "an approach"}`;
    case "resource":
      return `${who} shared a resource${title ? `: ${title}` : ""}`;
    case "discuss":
      return `${who} started a discussion on ${title || ev.problem_slug || "a problem"}`;
    default:
      return `${who} · ${TYPE_LABEL[ev.event_type] || ev.event_type}`;
  }
}

/** §51 primitives on every row. Narrow by design — no moderation platform. */
function RowMenu({
  ev,
  onDone,
}: {
  ev: RankedFeedEvent;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const run = async (action: "report" | "block" | "delete") => {
    const spec = FEED_ACTIONS.find((a) => a.id === action);
    if (!spec) return;
    if (spec.confirm && !window.confirm(spec.confirm)) return;
    setBusy(true);
    setNote(null);
    try {
      if (action === "report") {
        await reportFeedEvent(ev.id, "noise");
        track("feed_reported", { event_type: ev.event_type });
        setNote("Reported. It leaves your feeds.");
      } else if (action === "block") {
        await blockUser(ev.user_id);
        track("feed_blocked", {});
        setNote("Blocked.");
      }
      setOpen(false);
      onDone();
    } catch (err) {
      setNote(dataErrorMessage(err, "That didn't work."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative -mr-2 -mt-2.5 shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="More actions"
        aria-expanded={open}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-surface-raised hover:text-text-primary"
      >
        <Ellipsis className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </button>
      {open && (
        <>
          <button
            aria-hidden
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="popover-panel absolute right-0 top-full z-20 mt-1 min-w-36 p-1.5">
            {/* Feed events have no delete path yet, so the menu offers only what
                works: report and block, on other people's posts. */}
            {FEED_ACTIONS.filter((a) => a.id !== "delete").map((a) => (
              <button
                key={a.id}
                disabled={busy}
                onClick={() => void run(a.id)}
                className="block min-h-[44px] w-full rounded-md px-3 py-2 text-left text-sm font-medium text-text-secondary transition-colors hover:bg-surface-overlay hover:text-text-primary disabled:opacity-40 md:min-h-0"
              >
                {a.label}
              </button>
            ))}
          </div>
        </>
      )}
      {note && (
        <span className="absolute right-0 top-full z-20 mt-1 whitespace-nowrap rounded-md border border-hairline-strong bg-surface px-2 py-1 text-[13px] text-text-secondary">
          {note}
        </span>
      )}
    </div>
  );
}

/** Row actions are quiet pen-blue words, 44px tall on phones. */
export const feedActionCls =
  "inline-flex min-h-[44px] items-center text-sm font-semibold leading-5 text-pattern underline-offset-[3px] hover:underline md:min-h-[32px]";

/** One post's space on the sheet; rows are divided by the list, not boxed. */
export const feedRowCls = "flex gap-3 px-4 py-4 sm:px-8";

function ActionLink({ href, onClick, children }: { href: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={onClick} className={feedActionCls}>
      {children}
    </Link>
  );
}

export function FeedEventCard({
  ev,
  meta,
  viewerId,
  onChanged,
}: {
  ev: RankedFeedEvent;
  meta?: ProblemMeta;
  viewerId: string | null;
  onChanged: () => void;
}) {
  const [now] = useState(() => Date.now());
  const mates = useCachedQuery(["my-squads", "mates"], getSquadMates).data;
  const name = ev.actor?.username ?? "Someone";
  const isSelf = viewerId != null && ev.user_id === viewerId;
  const solve = isSolve(ev);
  const title = ev.problem_title || meta?.title || (ev.problem_slug ? titleFromSlug(ev.problem_slug) : null);
  const t = metaDuration(ev);
  const verified = metaVerified(ev);
  const caption = metaCaption(ev);
  const level = metaLevel(ev);
  const pattern = metaPattern(ev);
  const difficulty = ev.difficulty ? String(ev.difficulty) : meta?.difficulty ?? null;
  const usefulness = Number(ev.usefulness ?? 0);
  const milestone = ev.event_type === "squad_milestone" || ev.event_type === "streak";

  // The problem title is the row's "Open": same destination and event as the
  // old Open button, without spending a slot in the action row on it.
  const object = (fallback: string) =>
    title ? (
      ev.problem_slug ? (
        <Link
          href={`/practice/${ev.problem_slug}`}
          onClick={() => track("feed_action", { via: "open_problem" })}
          className="font-medium text-text-primary underline-offset-[3px] hover:underline"
        >
          {title}
        </Link>
      ) : (
        <span className="font-medium text-text-primary">{title}</span>
      )
    ) : (
      <span>{fallback}</span>
    );

  let verb: React.ReactNode;
  switch (ev.event_type) {
    case "solve":
    case "solved":
      verb = importCount(ev) != null ? (
        <>synced <span className="font-medium text-text-primary">{solvesLabel(importCount(ev) as number)}</span> from LeetCode</>
      ) : (
        <>
          solved {object("a problem")}
          {t != null && (
            <>
              {" "}in <span className="text-text-primary tnum">{fmtClock(t)}</span>
            </>
          )}
        </>
      );
      break;
    case "challenge":
      verb = <>sent a challenge{title ? <> on {object("")}</> : null}</>;
      break;
    case "complete":
    case "completed":
      verb = <>completed a challenge{title ? <> on {object("")}</> : null}</>;
      break;
    case "teach":
      verb = <>explained {object("an approach")}</>;
      break;
    case "resource":
      verb = <>shared {object("a resource")}</>;
      break;
    case "discuss":
      verb = <>started a discussion on {object(ev.problem_slug || "a problem")}</>;
      break;
    case "stuck":
      verb = (
        <>
          asked for {level ? `a ${LEVEL_LABEL[level].toLowerCase()}` : "help"}
          {title ? <> on {object("")}</> : null}
        </>
      );
      break;
    case "improve":
      verb = <>got faster on {object("a problem")}</>;
      break;
    case "squad_milestone": {
      const goal = ev.metadata?.kind === "goal_set" && typeof ev.metadata?.title === "string"
        ? (ev.metadata.title as string)
        : null;
      verb = goal ? (
        <>
          set a squad goal: <span className="font-medium text-text-primary">{goal}</span>
        </>
      ) : (
        <>hit a squad milestone</>
      );
      break;
    }
    default:
      verb = <>· {TYPE_LABEL[ev.event_type] || ev.event_type}</>;
  }

  const headline = (
    <p className="text-[15px] leading-6 text-text-secondary [overflow-wrap:anywhere]">
      <span className="font-semibold text-text-primary">{name}</span> {verb}
    </p>
  );
  const byline = (
    <p className="text-sm leading-5 text-text-secondary">
      <span className="tnum">{timeAgo(ev.created_at)}</span>
      {solve && verified === true && <span className="text-verified">, checked with LeetCode</span>}
      {solve && verified === false && <span>, self-reported</span>}
    </p>
  );
  const avatar = <Avatar name={name} src={ev.actor?.avatar_url} size="md" />;

  if (milestone) {
    return (
      <article aria-label={describe(ev, meta)} className={feedRowCls}>
        {avatar}
        <div className="min-w-0 flex-1">
          {headline}
          {byline}
        </div>
        {!isSelf && <RowMenu ev={ev} onDone={onChanged} />}
      </article>
    );
  }

  // One primary destination per kind. Solves get Compare + Challenge, the
  // rest get the object they point at.
  const actions: React.ReactNode[] = [];
  if (solve && ev.problem_slug) {
    actions.push(
      <ActionLink
        key="compare"
        href={`/practice/${ev.problem_slug}/compare`}
        onClick={() => track("feed_action", { via: "compare" })}
      >
        Compare
      </ActionLink>
    );
  }
  // Only a squad mate can be challenged.
  if (solve && ev.actor && mates?.some((m) => m.id === ev.user_id)) {
    actions.push(
      <ActionLink
        key="challenge"
        href={`/challenges?to=${ev.user_id}`}
        onClick={() => track("feed_action", { via: "challenge_back" })}
      >
        Challenge {name}
      </ActionLink>
    );
  }
  if (ev.event_type === "teach" && ev.object_type === "approach" && ev.object_id) {
    actions.push(
      <ActionLink
        key="read"
        href={`/approach/${ev.object_id}`}
        onClick={() => track("feed_action", { via: "read_approach" })}
      >
        Read approach
      </ActionLink>
    );
  }
  if (ev.event_type === "challenge" || ev.event_type === "complete" || ev.event_type === "completed") {
    actions.push(
      <ActionLink key="view" href="/challenges" onClick={() => track("feed_action", { via: "view_challenge" })}>
        View challenge
      </ActionLink>
    );
  }
  if (ev.event_type === "stuck") {
    actions.push(
      <ActionLink key="help" href="/stuck" onClick={() => track("feed_action", { via: "help" })}>
        {ev.actor ? `Help ${name}` : "Help"}
      </ActionLink>
    );
  }
  if (
    actions.length === 0 &&
    ev.problem_slug &&
    !solve &&
    ev.event_type !== "stuck"
  ) {
    actions.push(
      <ActionLink
        key="open"
        href={`/practice/${ev.problem_slug}`}
        onClick={() => track("feed_action", { via: "open_problem" })}
      >
        Open
      </ActionLink>
    );
  }

  const improvedFrom = metaNumber(ev, "previous_failed_sec");
  const improvedTo = metaNumber(ev, "solved_sec");

  const showFacts =
    ((solve && importCount(ev) == null) || ev.event_type === "teach" || ev.event_type === "challenge" ||
      ev.event_type === "complete" || ev.event_type === "completed") &&
    (difficulty || pattern || (solve && meta?.number));

  return (
    <article aria-label={describe(ev, meta)} className={feedRowCls}>
      {avatar}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {headline}
            {byline}
          </div>
          {!isSelf && <RowMenu ev={ev} onDone={onChanged} />}
        </div>

        {showFacts && (
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
            {difficulty && <DifficultyBadgeNew difficulty={difficulty} size="sm" />}
            {pattern && <PatternChip label={pattern} />}
            {solve && meta?.number && <span className="text-[13px] leading-5 text-text-secondary tnum">Number {meta.number}</span>}
          </p>
        )}

        {ev.event_type === "stuck" && level && (
          <p className="mt-1 text-sm leading-5 text-text-secondary">Wants: {LEVEL_LABEL[level].toLowerCase()}</p>
        )}
        {ev.event_type === "challenge" && t != null && (
          <p className="mt-1 text-sm leading-5 text-text-secondary">
            Time to beat: <span className="font-semibold text-text-primary tnum">{fmtClock(t)}</span>
          </p>
        )}
        {ev.event_type === "improve" && improvedTo != null && (
          <p className="mt-1 text-sm leading-5 text-text-secondary">
            {improvedFrom != null ? `Failed at ${fmtClock(improvedFrom)} before. ` : ""}
            Now <span className="font-semibold text-verified tnum">{fmtClock(improvedTo)}</span>
          </p>
        )}

        {/* What the author wrote, in the reading face. */}
        {caption && (
          <blockquote className="mt-2 max-w-[62ch] whitespace-pre-wrap font-display text-base leading-7 text-text-primary [overflow-wrap:anywhere]">
            {caption}
          </blockquote>
        )}

        {usefulness > 0 && (
          <p className="mt-1 text-sm leading-5 text-text-secondary">
            {actionabilityLabel(usefulness, (now - new Date(ev.created_at).getTime()) / 3600000)}
          </p>
        )}

        {actions.length > 0 && <div className="mt-1 flex flex-wrap items-center gap-x-5">{actions}</div>}
      </div>
    </article>
  );
}
