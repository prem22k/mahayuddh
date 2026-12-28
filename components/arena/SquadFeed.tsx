"use client";

import React from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { ruled, SheetHeading } from "@/components/ui/Paper";
import { PersonLink } from "@/components/ui/PersonLink";
import { formatDuration, shownSolveSec, titleFromSlug } from "@/lib/format";
import { solveEvidence } from "@/lib/feedPolicy";
import type { FeedEvent } from "@/types/database";

function timeAgo(iso: string): string {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return days === 1 ? "yesterday" : `${days}d ago`;
}

function meta(e: FeedEvent) {
  const m = e.metadata ?? {};
  const dur = shownSolveSec(typeof m.duration_sec === "number" ? m.duration_sec : null);
  const pattern = typeof m.pattern === "string" && m.pattern.length > 0 ? m.pattern : null;
  const verified = solveEvidence(m);
  const slug =
    e.problem_slug ?? (typeof m.problem_slug === "string" ? (m.problem_slug as string) : null);
  const problem = e.problem_title || (slug ? titleFromSlug(slug) : null);
  return { dur, pattern, verified, problem };
}

function Strong({ children }: { children: React.ReactNode }) {
  return <span className="text-text-primary">{children}</span>;
}

/** The action phrase after the actor's name. Only what the row records. */
function describe(e: FeedEvent): React.ReactNode {
  const { dur, problem } = meta(e);
  const t = formatDuration(dur);
  const p = problem ? <Strong>{problem}</Strong> : "a problem";
  switch (e.event_type) {
    case "solve":
    case "solved": {
      // A LeetCode sync's summary row: older solves, counted rather than listed.
      const n = e.object_type === "import" ? e.metadata?.count : null;
      if (typeof n === "number" && n > 0) {
        return <>synced <Strong>{n} {n === 1 ? "solve" : "solves"}</Strong> from LeetCode</>;
      }
      return (
        <>
          solved {p}
          {t && (
            <>
              {" in "}
              <span className="text-text-primary tnum">{t}</span>
            </>
          )}
        </>
      );
    }
    case "teach":
      return <>explained an approach to {problem ? p : "a problem"}</>;
    case "challenge":
      return <>sent a challenge{problem ? <>: {p}</> : null}</>;
    case "complete":
    case "completed":
      return <>completed a challenge{problem ? <>: {p}</> : null}</>;
    case "resource":
      return <>shared a resource{problem ? <>: {p}</> : null}</>;
    case "discuss":
      return <>started a discussion on {p}</>;
    case "stuck":
      return <>is stuck{problem ? <> on {p}</> : null}</>;
    case "improve":
      return <>improved {p}</>;
    default:
      return e.event_type.replace(/_/g, " ");
  }
}

/** The last few things your squad did, as ruled rows. */
export function SquadFeed({ events }: { events: FeedEvent[] }) {
  return (
    <section aria-labelledby="squad-feed-h">
      <SheetHeading
        id="squad-feed-h"
        title="From your squad"
        aside={
          events.length > 0 && (
            <Link href="/feed" className="inline-flex min-h-[44px] items-center text-sm font-semibold leading-5 text-pattern underline-offset-[3px] hover:underline md:min-h-0">
              See the whole feed
            </Link>
          )
        }
      />
      {events.length > 0 ? (
        <ul className={`mt-3 ${ruled}`}>
          {events.map((e) => {
            const actor = e.actor ?? e.actor_profile;
            const name = actor?.username ?? "Someone";
            return (
              <li key={e.id} className="flex items-start gap-3 py-3">
                <PersonLink username={actor?.username} picture className="mt-0.5">
                  <Avatar name={name} src={actor?.avatar_url} />
                </PersonLink>
                <p className="min-w-0 flex-1 text-[15px] leading-6 text-text-secondary">
                  <PersonLink username={actor?.username} className="font-semibold text-text-primary">
                    {name}
                  </PersonLink>{" "}
                  {describe(e)}
                  <span className="block text-sm leading-5 text-text-tertiary tnum">
                    {e.created_at ? timeAgo(e.created_at) : ""}
                    {(e.event_type === "solve" || e.event_type === "solved") && meta(e).verified === true && ", checked with LeetCode"}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-[15px] leading-6 text-text-secondary">When someone in your squad solves or explains a question, it shows up here.</p>
      )}
    </section>
  );
}
