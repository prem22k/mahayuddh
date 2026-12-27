"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { Progress } from "@/components/ui/Paper";
import { Skeleton } from "@/components/ui/States";
import { LEGAL } from "@/lib/legal";

/**
 * The Arena's right page: what's waiting on you, one ruled row each. The page
 * decides what's open and passes only data it already has.
 */

function Row({ href, title, children, extra, onClick }: { href: string; title: string; children?: React.ReactNode; extra?: React.ReactNode; onClick?: () => void }) {
  return (
    <li>
      <Link href={href} onClick={onClick} className="group block py-3.5">
        <span className="block text-[15px] font-semibold leading-6 text-text-primary group-hover:text-pattern">{title}</span>
        {extra}
        {children && <span className="block text-sm leading-[21px] text-text-secondary tnum">{children}</span>}
      </Link>
    </li>
  );
}

export function WaitingSkeleton() {
  return (
    <li className="py-3.5" aria-hidden>
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="mt-1.5 h-4 w-1/2" />
    </li>
  );
}

export function ChallengeRowItem({
  challenge,
  waiting,
}: {
  challenge: { fromName: string; problemTitle: string; beat: string | null; due: string | null };
  /** Total pending challenges addressed to the caller. */
  waiting: number;
}) {
  return (
    <Row href="/challenges" title={`${challenge.fromName} challenged you`}>
      {challenge.problemTitle}
      {challenge.beat && `, in under ${challenge.beat}`}
      {challenge.due && `, by ${challenge.due}`}.{waiting > 1 && ` ${waiting - 1} more waiting.`}
    </Row>
  );
}

export function StreakRow({
  days,
  error,
  members,
  callerId,
}: {
  /** null while the streak is loading. */
  days: number | null;
  error: boolean;
  /** Every member, with whether they solved something today (squad-local day). */
  members: { id: string; name: string; solved: boolean }[];
  callerId: string | null;
}) {
  if (days == null && !error) return <WaitingSkeleton />;
  const missing = members.filter((m) => !m.solved).map((m) => (m.id === callerId ? "you" : m.name));
  const mine = missing.includes("you");
  const title = days == null ? "Squad streak" : days === 0 ? "No squad streak yet" : `${days}-day squad streak`;
  return (
    <Row
      href="/squad"
      title={title}
      extra={
        members.length > 0 && (
          <span className="my-1.5 flex flex-wrap gap-1.5" role="img" aria-label={`${members.length - missing.length} of ${members.length} have solved today`}>
            {members.map((m) => (
              <span
                key={m.id}
                title={`${m.name}: ${m.solved ? "solved today" : "not yet"}`}
                className={m.solved ? "h-2.5 w-2.5 rounded-full bg-verified" : "h-2.5 w-2.5 rounded-full border border-text-tertiary"}
              />
            ))}
          </span>
        )
      }
    >
      {error
        ? "Today's solves couldn't load."
        : missing.length === 0
          ? "Everyone has solved today."
          : missing.length > 3
            ? `${mine ? "You and " : ""}${missing.length - (mine ? 1 : 0)} ${mine ? "others" : "people"} still need to solve today.`
            : `Still to solve today: ${new Intl.ListFormat("en").format(missing)}.`}
    </Row>
  );
}

export function GoalRow({ goal }: { goal: { title: string; done: number; target: number; daysRemaining: number | null } | null }) {
  if (!goal)
    return (
      <Row href="/squad" title="No squad goal">
        Set one, like 20 questions this week.
      </Row>
    );
  return (
    <Row href="/squad" title={goal.title} extra={<Progress value={Math.min(goal.done, goal.target)} total={goal.target} label={`${goal.title} progress`} className="my-2" />}>
      {goal.done} of {goal.target} questions
      {goal.daysRemaining != null && `, ${goal.daysRemaining} ${goal.daysRemaining === 1 ? "day" : "days"} left`}
    </Row>
  );
}

export function ReviewRowItem({ count }: { count: number }) {
  return count > 0 ? (
    <Row href="/practice/review" title={`${count} ${count === 1 ? "question" : "questions"} to do again`}>
      Ones you didn&apos;t finish, or solved a while ago.
    </Row>
  ) : (
    <Row href="/practice/review" title="Nothing to review">
      Questions come back here when it&apos;s time to do them again.
    </Row>
  );
}

const POLICY_SEEN = "mahayuddh:policy-seen";

// No storage reads as "not seen": telling them again beats never telling them.
const policySeen = () => {
  try {
    return localStorage.getItem(POLICY_SEEN);
  } catch {
    return null;
  }
};
const never = () => () => {};

/** The privacy page promises to tell people in the app when it changes. Gone once they open it. */
export function PolicyRow({ joined }: { joined: string | undefined }) {
  const seen = useSyncExternalStore(never, policySeen, () => LEGAL.changedAt);
  if (!joined || seen === LEGAL.changedAt || Date.parse(joined) >= Date.parse(LEGAL.changedAt)) return null;
  return (
    <Row
      href="/privacy#changes"
      title="Our privacy page changed"
      onClick={() => {
        try {
          localStorage.setItem(POLICY_SEEN, LEGAL.changedAt);
        } catch {
          // Shown again next time.
        }
      }}
    >
      From 3 January we record how people use the site. See what is hidden, and how to turn it off.
    </Row>
  );
}

export function LinkRow({ href, title, body }: { href: string; title: string; body: string }) {
  return (
    <Row href={href} title={title}>
      {body}
    </Row>
  );
}
