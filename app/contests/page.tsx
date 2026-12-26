"use client";

import React, { useEffect, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { ContestsSheetSkeleton } from "@/components/skeletons/ContestsSkeleton";
import { Fold } from "@/components/ui/Fold";
import { sheetCls, sheetPad } from "@/components/ui/Paper";
import { Select } from "@/components/ui/Select";
import { EmptyState, ErrorCard } from "@/components/ui/States";
import { oneOf, useStoredState } from "@/hooks/useStoredState";
import { useCachedQuery } from "@/lib/cache/query";
import {
  CALENDARS,
  SITE,
  dayLabel,
  googleCalendarUrl,
  groupByDay,
  icsHref,
  isFirstContest,
  isUsualTime,
  lengthLabel,
  timeLabel,
  untilLabel,
  whenLabel,
  type Contest,
  type Platform,
} from "@/lib/contestTimetable";
import { getUpcomingContests } from "@/lib/data/contests";
import { cn } from "@/lib/utils";

const linkCls = "inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline";

type Filter = "all" | Platform;
const parseFilter = oneOf<Filter>(["all", ...CALENDARS.map(([p]) => p)]);

/** The time now, moved on each minute. */
function useMinute(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const outside = { target: "_blank", rel: "noopener noreferrer" } as const;

/** "Add to calendar", opening to the two ways of doing it. */
function AddToCalendar({ contest, iconOnly = false }: { contest: Contest; iconOnly?: boolean }) {
  const item = "flex min-h-[44px] items-center whitespace-nowrap px-4 text-[15px] text-text-primary hover:bg-surface-raised";
  return (
    <details className="relative shrink-0" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && (e.currentTarget.open = false)}>
      <summary
        aria-label={iconOnly ? `Add ${contest.title} to calendar` : undefined}
        title={iconOnly ? "Add to calendar" : undefined}
        className={cn(
          "flex min-h-[44px] cursor-pointer list-none items-center justify-center rounded-md text-text-secondary hover:bg-surface-raised hover:text-text-primary [&::-webkit-details-marker]:hidden",
          iconOnly ? "w-11" : "gap-2 px-3 text-sm font-medium max-sm:-ml-3"
        )}
      >
        <CalendarPlus className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
        {!iconOnly && "Add to calendar"}
      </summary>
      <div className={cn("absolute top-full z-20 mt-1 rounded-md border border-hairline-strong bg-surface py-1 shadow-lifted", iconOnly ? "right-0" : "left-0")}>
        {/* tabIndex: Safari only focuses a clicked link that has one, and the blur above needs it. */}
        <a href={googleCalendarUrl(contest)} {...outside} tabIndex={0} className={item}>
          Google Calendar
        </a>
        <a href={icsHref(contest)} download={`${contest.platform}-contest.ics`} tabIndex={0} className={item}>
          Other calendar (.ics file)
        </a>
      </div>
    </details>
  );
}

/** The round to look at now. If it's a hard one, `easier` is the next that suits a first-timer. */
function NextContest({ contest, easier, now }: { contest: Contest; easier?: Contest; now: number }) {
  const facts = [
    `${dayLabel(contest.starts_at, now)}, ${timeLabel(contest.starts_at)}`,
    contest.duration_min ? lengthLabel(contest.duration_min) : null,
    SITE[contest.platform],
    isUsualTime(contest.platform) ? "Usual time" : null,
    isFirstContest(contest) ? "Good first contest" : null,
  ].filter(Boolean);
  return (
    <section aria-labelledby="next-contest" className={sheetPad}>
      <h2 id="next-contest" className="break-words font-display text-[26px]/[32px] font-semibold text-text-primary md:text-[32px]/[38px]">
        {contest.title}
      </h2>
      <p className="mt-2 text-[15px] leading-6 text-text-secondary tnum">{facts.join(". ")}.</p>
      <p className="mt-1 text-[17px] font-semibold leading-7 text-text-primary tnum">Starts {untilLabel(contest.starts_at, now)}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        {contest.url && (
          <a
            href={contest.url}
            {...outside}
            className="inline-flex h-12 items-center rounded-md bg-primary px-6 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
          >
            {contest.platform === "other" ? "Open contest" : `Open on ${SITE[contest.platform]}`}
          </a>
        )}
        <AddToCalendar contest={contest} />
      </div>
      {easier?.url && (
        <p className="mt-4 text-[15px] leading-6 text-text-secondary">
          Never done one? Start with{" "}
          <a href={easier.url} {...outside} className="font-semibold text-pattern underline-offset-[3px] hover:underline">
            {easier.title}
          </a>
          , {whenLabel(easier.starts_at, now)}.
        </p>
      )}
    </section>
  );
}

function Row({ contest }: { contest: Contest }) {
  const facts = [
    contest.duration_min ? lengthLabel(contest.duration_min) : null,
    SITE[contest.platform],
    isUsualTime(contest.platform) ? "usual time" : null,
  ].filter(Boolean);
  return (
    <li className="flex items-start gap-3 py-2">
      <span className="w-[68px] shrink-0 whitespace-nowrap pt-2.5 text-[15px] font-semibold leading-6 text-text-primary tnum">
        {timeLabel(contest.starts_at)}
      </span>
      <div className="min-w-0 flex-1">
        {contest.url ? (
          <a href={contest.url} {...outside} className={cn(linkCls, "break-words py-2.5 leading-6")}>
            {contest.title}
          </a>
        ) : (
          <p className="py-2.5 text-[15px] font-semibold leading-6 text-text-primary">{contest.title}</p>
        )}
        <p className="-mt-1.5 text-sm leading-5 text-text-secondary">{facts.join(", ")}</p>
        {isFirstContest(contest) && <p className="text-sm font-semibold leading-5 text-text-primary">Good first contest</p>}
      </div>
      <AddToCalendar contest={contest} iconOnly />
    </li>
  );
}

const calendarLinks = (only?: Filter) =>
  CALENDARS.filter(([p]) => !only || only === "all" || p === only).map(([p, href]) => (
    <a key={p} href={href} {...outside} className={linkCls}>
      {SITE[p]} calendar
    </a>
  ));

function Timetable({ contests }: { contests: Contest[] }) {
  const now = useMinute();
  const [filter, setFilter] = useStoredState<Filter>("mahayuddh_contest_site", "all", parseFilter);
  // The fetch leaves out started rounds; this drops one that starts while the page is open.
  const upcoming = contests.filter((c) => Date.parse(c.starts_at) > now);
  const shown = upcoming.filter((c) => filter === "all" || c.platform === filter);

  if (upcoming.length === 0) {
    return (
      <div className={`${sheetCls} rounded-lg px-4 sm:px-8`}>
        <EmptyState
          heading="No contests listed yet"
          body="Upcoming rounds show up here. Until then, check each site's own calendar."
          action={<div className="flex flex-wrap gap-x-5">{calendarLinks()}</div>}
        />
      </div>
    );
  }

  const [next, ...rest] = shown;
  return (
    <div className={`${sheetCls} rounded-lg`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-hairline-strong px-4 py-3 sm:px-8">
        {/* Five names don't fit side by side at 360px. */}
        <Select label="Site" value={filter} onChange={(v) => setFilter(v as Filter)}>
          <option value="all">All sites</option>
          {CALENDARS.map(([p]) => (
            <option key={p} value={p}>
              {SITE[p]}
            </option>
          ))}
        </Select>
        <p className="text-[15px] leading-6 text-text-secondary">All times are Indian time.</p>
      </div>
      {next ? (
        <NextContest contest={next} easier={isFirstContest(next) ? undefined : rest.find(isFirstContest)} now={now} />
      ) : (
        <div className={sheetPad}>
          <p className="text-[15px] leading-6 text-text-secondary">Nothing listed for this site right now.</p>
          {calendarLinks(filter)}
        </div>
      )}
      {groupByDay(rest, now).map(({ day, contests: rows }) => (
        <section key={day} aria-label={day} className="border-t border-hairline-strong px-4 sm:px-8 md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-4">
          <h2 className="pt-4 text-[15px] font-semibold leading-6 text-text-secondary md:pt-[18px] md:text-text-primary">{day}</h2>
          <ul className="divide-y divide-hairline">
            {rows.map((c) => (
              <Row key={`${c.platform}-${c.starts_at}`} contest={c} />
            ))}
          </ul>
        </section>
      ))}
      {shown.some((c) => isUsualTime(c.platform)) && (
        <p className="border-t border-hairline-strong px-4 py-4 text-sm leading-5 text-text-secondary sm:px-8">
          &quot;Usual time&quot; means the round runs then every week or two. The site can move it, so check there on the day.
        </p>
      )}
    </div>
  );
}

export default function ContestsPage() {
  const query = useCachedQuery(["contests"], getUpcomingContests);

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4">
      {/* The top bar already says it from md up. */}
      <h1 className="font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary md:sr-only">Contests</h1>

      {query.isLoading ? (
        <ContestsSheetSkeleton />
      ) : query.data ? (
        <Timetable contests={query.data} />
      ) : (
        <ErrorCard message="We couldn't load the timetable. Try again." onRetry={() => void query.refresh()} />
      )}

      <Fold label="New to contests?">
        <ul className="max-w-[62ch] space-y-2 text-[15px] leading-6 text-text-primary">
          <li>A contest is a few coding questions with a timer. Everyone starts together.</li>
          <li>Your rank can&apos;t hurt you. A low first score is normal.</li>
          <li>Solving one question is a good first result.</li>
          <li>Start with a round marked &quot;Good first contest&quot;.</li>
          <li>The day before, make an account on the site and check you can submit code there.</li>
        </ul>
      </Fold>
    </div>
  );
}
