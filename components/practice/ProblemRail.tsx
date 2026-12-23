"use client";

import React from "react";
import Link from "next/link";
import type { Taught } from "@/lib/hints";
import { ruled } from "@/components/ui/Paper";
import { formatDuration } from "@/lib/format";
import { primerReadMinutes } from "@/lib/data/primers";
import type { Primer, Suggestion } from "@/types/database";

/** "just now" / "40m ago" / "18h ago" / "3d ago". */
function sinceLabel(iso: string): string {
  const mins = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/** A near deadline reads as a weekday ("due Fri"); a far one as a date. */
function dueLabel(iso: string): string {
  const d = new Date(iso);
  const days = (d.getTime() - Date.now()) / 86_400_000;
  if (days < 0) return "past due";
  if (days < 6) return `due ${d.toLocaleDateString(undefined, { weekday: "short" })}`;
  return `due ${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

const rowCls = "group block min-h-[44px] py-3";
const titleCls = "block text-[15px] font-semibold leading-6 text-text-primary underline-offset-[3px] group-hover:underline";

/** A headed list on the side page. */
function SideSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="type-title text-text-primary">
        {title}
      </h2>
      <ul className={`mt-3 ${ruled}`}>{children}</ul>
    </section>
  );
}

export function OpenChallenges({
  challenges,
  userId,
}: {
  challenges: Suggestion[];
  userId: string | null;
}) {
  if (challenges.length === 0) return null;
  const who = (id: string, name?: string | null) => (id === userId ? "you" : name || "a squad member");
  return (
    <SideSection id="open-challenges-heading" title="Open challenges">
      {challenges.map((c) => {
        const beat = c.beat_time ? formatDuration(c.sender_time_sec) : null;
        const from = who(c.from_user, c.from_profile?.username);
        return (
          <li key={c.id}>
            <Link href={`/c/${c.id}`} className={rowCls}>
              <span className={`${titleCls} break-words`}>
                {from === "you" ? "You" : from} challenged {who(c.to_user, c.to_profile?.username)}
              </span>
              <span className="block text-sm text-text-secondary tnum">
                {beat ? `Beat ${beat}` : "Solve it"}
                {c.deadline_at && `, ${dueLabel(c.deadline_at)}`}. {c.accepted_at ? "Accepted" : "Not accepted yet"},
                sent {sinceLabel(c.created_at)}.
              </span>
            </Link>
          </li>
        );
      })}
    </SideSection>
  );
}

/** For a question we teach: its hints one at a time, or the whole idea from the start. */
export function OurHelp({ help }: { help: Taught }) {
  return (
    <SideSection id="our-help-heading" title="Not sure how to start?">
      <li>
        <Link href={help.hints} className={rowCls}>
          <span className={titleCls}>Get hints for this one</span>
          <span className="block text-sm text-text-secondary">They open one at a time.</span>
        </Link>
      </li>
      <li>
        <Link href={help.lesson} className={rowCls}>
          <span className={titleCls}>Learn {help.title}</span>
          <span className="block text-sm text-text-secondary">The whole idea, from the start.</span>
        </Link>
      </li>
    </SideSection>
  );
}

export function LearnFirst({ primers }: { primers: Primer[] }) {
  if (primers.length === 0) return null;
  return (
    <SideSection id="learn-first-heading" title="Learn first">
      {primers.slice(0, 1).map((p) => (
        <li key={p.slug}>
          <Link href={`/primers/${p.slug}`} className={rowCls}>
            <span className={titleCls}>{p.title}</span>
            {/* Read time is a content-length estimate, never tracked state. */}
            <span className="block text-sm text-text-secondary">About {primerReadMinutes(p)} min to read</span>
          </Link>
        </li>
      ))}
    </SideSection>
  );
}
