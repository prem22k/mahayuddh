"use client";

import { decodePathSegment } from "@/lib/pathSegment";
import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSolving } from "@/components/providers/SolvingProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { ErrorCard, EmptyState } from "@/components/ui/States";
import { PatternHubSkeleton } from "@/components/skeletons/PatternsSkeleton";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { PersonLink } from "@/components/ui/PersonLink";
import { Crumbs } from "@/components/learn/Crumbs";
import { QuestionRow } from "@/components/matrix/QuestionRow";
import { Progress, ruled, SheetHeading, sheetPad } from "@/components/ui/Paper";
import { FilterChips, StatusGlyph } from "@/components/ui/ProblemRow";
import type { ProblemStatus } from "@/components/ui/ProblemRow";
import { ROADMAP } from "@/content/primers/roadmap";
import { getPrimersForPatterns } from "@/lib/data/primers";
import { getCatalogByTopic } from "@/lib/data/problems";
import { getApproachesForSlugs } from "@/lib/data/approaches";
import { getSharedResources } from "@/lib/data/vault";
import { getStuckRequestsForPattern } from "@/lib/data/stuck";
import { getSquadProblemStatuses } from "@/lib/data/sheets";
import { getActiveSquadId, getSquadMemberIds } from "@/lib/data/squads";
import { getVerifiedSolvers } from "@/lib/data/squadActivity";
import { copyVaultToNotebook } from "@/lib/data/notebook";
import { TeacherList } from "@/components/profile/TeacherList";
import { dataErrorMessage } from "@/lib/data/errors";
import { daysBetween, relativeDays, titleFromSlug } from "@/lib/format";
import { Problem, Approach, SharedResource, StuckRequest, StuckLevel } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const NO_STARTERS: Problem[] = [];
const NO_CATALOG = new Map<string, Problem>();
const NO_APPROACHES: Approach[] = [];
const NO_ASKS: StuckRequest[] = [];
const NO_VAULT: SharedResource[] = [];
const NO_STATUS_REC: Record<string, "solved" | "attempted"> = {};
const NO_VERIFIED_REC: Record<string, boolean> = {};
const NO_POOL: string[] = [];

const STATUS_FILTERS = ["All", "To do", "Attempted", "Solved"] as const;
const LEVELS = ["Any level", "Easy", "Medium", "Hard"] as const;
const linkCls = "text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";
const actionLink = cn(linkCls, "inline-flex min-h-[44px] items-center md:min-h-0");

// A topic from the catalogue: its questions, then what the squad and community
// have written about it. All projections over existing tables.
export default function PatternPage() {
  const params = useParams<{ topic: string }>();
  const topic = decodePathSegment(params.topic);
  const { startSolving } = useSolving();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();

  const [notice, setNotice] = useState<string | null>(null);
  const [copyingId, setCopyingId] = useState<string | null>(null);
  const [showAllApproaches, setShowAllApproaches] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [level, setLevel] = useState<string>("Any level");

  const patternHubQ = useCachedQuery(
    topic ? ["pattern-hub", topic] : null,
    async () => {
      const [primers, catalog, vault] = await Promise.all([
        getPrimersForPatterns([topic]).catch(() => []),
        getCatalogByTopic(topic, 30).catch(() => []),
        getSharedResources().catch(() => []),
      ]);
      const p = primers[0] ?? null;
      const starterSlugs = p?.starter_slugs?.length ? p.starter_slugs : catalog.slice(0, 3).map((c) => c.title_slug);
      const bySlug = new Map(catalog.map((c) => [c.title_slug, c]));
      const ordered = starterSlugs.slice(0, 6).map(
        (s) =>
          bySlug.get(s) ?? {
            title_slug: s,
            title: s.split("-").map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(" "),
            difficulty: "Medium" as Problem["difficulty"],
            question_id: s,
            paid_only: false,
            topics: [topic],
            updated_at: new Date().toISOString(),
          }
      );
      const pool = Array.from(new Set([...starterSlugs, ...catalog.slice(0, 30).map((c) => c.title_slug)]));
      const approaches = await getApproachesForSlugs(pool, 10).catch(() => []);
      const t = topic.toLowerCase();
      const vaultPicks = vault.filter(
        (r) => r.title.toLowerCase().includes(t) || r.content.toLowerCase().includes(t)
      ).slice(0, 3);

      return {
        primer: p,
        starters: ordered,
        catalogBySlug: bySlug,
        approaches,
        vaultPicks,
        pool,
      };
    },
    { freshForMs: 10 * 60_000 }
  );

  const hubData = patternHubQ.data;
  const primer = hubData?.primer ?? null;
  const starters = hubData?.starters ?? NO_STARTERS;
  const catalogBySlug = hubData?.catalogBySlug ?? NO_CATALOG;
  const approaches = hubData?.approaches ?? NO_APPROACHES;
  const vaultPicks = hubData?.vaultPicks ?? NO_VAULT;
  const pool = hubData?.pool ?? NO_POOL;

  const questions = useMemo(() => {
    const first = new Set(starters.map((x) => x.title_slug));
    return [...starters, ...[...catalogBySlug.values()].filter((c) => !first.has(c.title_slug))];
  }, [starters, catalogBySlug]);

  // Open "I'm stuck" asks on this pattern's problems.
  const asksQ = useCachedQuery(
    topic && pool.length > 0 ? ["stuck-requests-for-pattern", topic] : null,
    () => getStuckRequestsForPattern(pool.slice(0, 40)),
    { freshForMs: 10_000 }
  );
  const asks = asksQ.data ?? NO_ASKS;

  // Honest progress over the starter list: your own marks plus the
  // squad total, both from shared statuses.
  const squadStatusesQ = useCachedQuery(
    user && topic && questions.length > 0 ? ["pattern-squad-statuses", topic] : null,
    async () => {
      const squadId = await getActiveSquadId();
      const memberIds = squadId ? await getSquadMemberIds(squadId) : [user!.id];
      const rows = await getSquadProblemStatuses(questions.map((s) => s.title_slug), memberIds);
      return { rows, inSquad: squadId !== null };
    }
  );

  const { ownStatus, squadSolves } = useMemo(() => {
    const rows = squadStatusesQ.data?.rows;
    if (!rows) return { ownStatus: NO_STATUS_REC, squadSolves: null };
    const mine: Record<string, "solved" | "attempted"> = {};
    const pairs = new Set<string>();
    for (const r of rows) {
      if (user && r.user_id === user.id && (r.status === "solved" || r.status === "attempted")) {
        mine[r.problem_slug] = r.status;
      }
      if (r.status === "solved" && starters.some((x) => x.title_slug === r.problem_slug)) pairs.add(`${r.user_id}:${r.problem_slug}`);
    }
    return { ownStatus: mine, squadSolves: squadStatusesQ.data?.inSquad ? pairs.size : null };
  }, [squadStatusesQ.data, user, starters]);

  // Verified overlay: LeetCode-sourced solve events for the viewer.
  const verifiedQ = useCachedQuery(
    userId && topic && questions.length > 0 ? ["pattern-verified-solvers", topic] : null,
    async () => {
      const map = await getVerifiedSolvers(questions.map((s) => s.title_slug), [userId as string]);
      const rec: Record<string, boolean> = {};
      for (const [slug, set] of map) if (set.has(userId as string)) rec[slug] = true;
      return rec;
    }
  );
  const ownVerified = verifiedQ.data ?? NO_VERIFIED_REC;

  if (patternHubQ.isLoading) return <PatternHubSkeleton />;
  if (patternHubQ.error && !patternHubQ.data) {
    return (
      <div className="mx-auto max-w-[880px]">
        <ErrorCard
          message={dataErrorMessage(patternHubQ.error, "Couldn't load this pattern.")}
          onRetry={() => void patternHubQ.refresh()}
        />
      </div>
    );
  }

  // Primer mistakes lead (they are curated); approach write-ups fill in.
  const mistakes = Array.from(
    new Set(
      [...(primer?.mistakes ?? []), ...approaches.map((a) => a.mistakes)]
        .map((m) => m?.trim())
        .filter(Boolean) as string[]
    )
  ).slice(0, 5);

  const solvedStarters = starters.filter((s) => ownStatus[s.title_slug] === "solved").length;
  const nextStarter = starters.find((s) => ownStatus[s.title_slug] !== "solved") ?? null;
  const allDone = starters.length > 0 && solvedStarters === starters.length;

  const start = (s: Problem) => {
    startSolving({
      id: s.question_id || s.title_slug,
      title: s.title,
      slug: s.title_slug,
      difficulty: s.difficulty,
      category: topic,
    });
  };

  const copyVault = async (id: string) => {
    setCopyingId(id);
    setNotice(null);
    try {
      await copyVaultToNotebook(id);
      setNotice("Copied to your notebook.");
      void invalidate("my-notes");
    } catch {
      setNotice("Couldn't copy that. Try again.");
    } finally {
      setCopyingId(null);
    }
  };

  const titleOf = (slug: string) =>
    starters.find((s) => s.title_slug === slug)?.title ?? catalogBySlug.get(slug)?.title ?? titleFromSlug(slug);
  const difficultyOf = (slug: string) =>
    starters.find((s) => s.title_slug === slug)?.difficulty ?? catalogBySlug.get(slug)?.difficulty ?? null;

  const shownApproaches = showAllApproaches ? approaches : approaches.slice(0, 3);
  const recognize = primer?.recognize_when?.[0];
  const practice = primer ? ROADMAP.find((r) => r.slug === primer.slug) : undefined;
  const shown = questions.filter((x) => {
    const st = ownStatus[x.title_slug];
    if (statusFilter === "Solved" && st !== "solved") return false;
    if (statusFilter === "Attempted" && st !== "attempted") return false;
    if (statusFilter === "To do" && st) return false;
    return level === "Any level" || x.difficulty === level;
  });
  const section = cn(sheetPad, "border-t border-hairline-strong");

  return (
    <div className="mx-auto max-w-[880px] space-y-5">
      <header>
        <Crumbs trail={[["Practice", "/practice"]]} />
        <h1 className="font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary md:text-[34px]">{topic.charAt(0).toUpperCase() + topic.slice(1)}</h1>
        <p className="mt-1 max-w-[62ch] text-[15px] leading-6 text-text-secondary">{recognize ?? `Questions and notes on ${topic}.`}</p>
        {starters.length > 0 && user && (
          <>
            <p className="mt-2 text-sm leading-5 text-text-secondary tnum">
              <span className="font-semibold text-text-primary">
                {solvedStarters} of {starters.length} starter questions solved
              </span>
              {squadSolves != null && `. Your squad has ${squadSolves} between you`}
            </p>
            <Progress value={solvedStarters} total={starters.length} label="Starter questions solved" className="mt-2 max-w-[420px]" />
          </>
        )}
        {(practice || primer) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            {practice && (
              <Link
                href={`/practice/patterns/${practice.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover md:min-h-[40px]"
              >
                Practise with hints
              </Link>
            )}
            {primer && (
              <Link href={`/primers/${primer.slug}`} className={actionLink}>
                Read the lesson
              </Link>
            )}
          </div>
        )}
      </header>

      {notice && (
        <p role="status" className="text-[15px] leading-6 text-text-secondary">
          {notice}{" "}
          <Link href="/notebook" className={linkCls}>
            Open notebook
          </Link>
        </p>
      )}

      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted">
        <section aria-labelledby="questions-heading" className={sheetPad}>
          <SheetHeading
            id="questions-heading"
            title="Questions"
            note={allDone ? `You've solved all ${starters.length} starter questions.` : "Start with the first few, then pick any."}
            aside={allDone ? <Link href="/practice/review" className={actionLink}>See what to do again</Link> : undefined}
          />
          {questions.length === 0 ? (
            <EmptyState heading="No questions here yet" body="The catalogue has nothing tagged with this topic." action={<Link href="/practice" className={actionLink}>Go to Practice</Link>} />
          ) : (
            <>
              <div className="mt-4 flex flex-col gap-2 md:flex-row md:flex-wrap md:justify-between">
                <FilterChips label="Filter by status" options={STATUS_FILTERS} value={statusFilter} onChange={setStatusFilter} />
                <FilterChips label="Filter by difficulty" options={LEVELS} value={level} onChange={setLevel} />
              </div>
              {shown.length === 0 ? (
                <EmptyState
                  heading="No questions match"
                  body="Clear the filters to see the whole topic."
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setStatusFilter("All");
                        setLevel("Any level");
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <ul className={cn(ruled, "mt-4")}>
                  {shown.map((x) => {
                    const st = ownStatus[x.title_slug];
                    const verified = st === "solved" && Boolean(ownVerified[x.title_slug]);
                    const glyph: ProblemStatus =
                      st === "solved" ? (verified ? "verified" : "self-reported") : st === "attempted" ? "attempted" : "none";
                    const isNext = nextStarter?.title_slug === x.title_slug;
                    return (
                      <QuestionRow
                        key={x.title_slug}
                        lead={<StatusGlyph status={glyph} />}
                        slug={x.title_slug}
                        title={x.title}
                        difficulty={x.difficulty}
                        next={isNext}
                        detail={
                          <>
                            {isNext && <span>Next up</span>}
                            {st === "solved" && <span>{verified ? "Verified on LeetCode" : "Marked by you"}</span>}
                            {st === "attempted" && <span>Attempted</span>}
                          </>
                        }
                        action={st === "solved" ? "Practise" : st === "attempted" ? "Resume" : "Start"}
                        onAction={() => start(x)}
                      />
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </section>

        <section aria-labelledby="stuck-heading" className={section}>
          <SheetHeading id="stuck-heading" title="Where your squad is stuck" />
          {asks.length === 0 ? (
            <p className="mt-2 text-[15px] leading-6 text-text-secondary">Nobody is asking for help on these questions right now.</p>
          ) : (
            <ul className={cn(ruled, "mt-3")}>
              {asks.slice(0, 3).map((a) => {
                const who = a.author?.username ?? null;
                const difficulty = difficultyOf(a.problem_slug);
                return (
                  <li key={a.id} className="flex items-center gap-3 py-3">
                    <PersonLink username={who} picture>
                      <Avatar name={who ?? "Someone"} src={who ? a.author?.avatar_url : null} />
                    </PersonLink>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-[15px] font-semibold leading-6 text-text-primary">
                        <PersonLink username={who}>{who ? `@${who}` : "Someone"}</PersonLink> is stuck on {titleOf(a.problem_slug)}
                      </p>
                      <p className="text-sm text-text-secondary">
                        Wants {stuckLevelWant(a.level)}. {relativeDays(daysBetween(a.created_at))}
                        {difficulty ? `, ${difficulty}` : ""}
                      </p>
                    </div>
                    <Link href="/stuck" className={actionLink}>
                      Help
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="teachers-heading" className={section}>
          <SheetHeading id="teachers-heading" title="Who teaches this well" />
          <div className="mt-3">
            <TeacherList pattern={topic} />
          </div>
        </section>

        {mistakes.length > 0 && (
          <section aria-labelledby="mistakes-heading" className={section}>
            <SheetHeading id="mistakes-heading" title="Common mistakes" />
            <ul className={cn(ruled, "mt-3")}>
              {mistakes.map((m, i) => (
                <li key={i} className="py-3 text-[15px] leading-6 text-text-primary">
                  {m}
                </li>
              ))}
            </ul>
          </section>
        )}

        {vaultPicks.length > 0 && (
          <section aria-labelledby="vault-heading" className={section}>
            <SheetHeading id="vault-heading" title="Templates" />
            <ul className={cn(ruled, "mt-3")}>
              {vaultPicks.map((r) => (
                <li key={r.id} className="py-3.5">
                  <p className="text-[15px] font-semibold leading-6 text-text-primary">{r.title}</p>
                  <p className="text-sm text-text-secondary">
                    {r.category}, by <PersonLink username={r.author_profile?.username}>@{r.author_profile?.username ?? "vault"}</PersonLink>
                  </p>
                  {r.content.trim() && (
                    <pre className="mt-2 whitespace-pre-wrap wrap-break-word rounded-md bg-well p-3 font-mono text-[13px] leading-5 text-text-secondary">
                      <span className="line-clamp-4">{r.content.trim()}</span>
                    </pre>
                  )}
                  <Button variant="secondary" className="mt-2 min-h-[44px] md:min-h-0" onClick={() => copyVault(r.id)} disabled={copyingId === r.id}>
                    {copyingId === r.id ? "Copying" : "Copy to my notebook"}
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {approaches.length > 0 && (
          <section aria-labelledby="community-heading" className={section}>
            <SheetHeading id="community-heading" title="How others solved them" />
            <ul className={cn(ruled, "mt-3")}>
              {shownApproaches.map((a) => {
                const handle = a.author?.username ?? null;
                return (
                  <li key={a.id}>
                    <Link href={`/practice/${a.problem_slug}`} className="group flex items-start gap-3 py-3.5">
                      <Avatar name={handle ?? "Squad"} src={a.author?.avatar_url} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold leading-6 text-text-primary group-hover:underline">{titleOf(a.problem_slug)}</span>
                        <span className="block text-sm text-text-secondary">
                          @{handle ?? "squad"}
                          {a.pattern ? `, ${a.pattern}` : ""}
                        </span>
                        <span className="mt-1 line-clamp-4 text-sm text-text-secondary">&ldquo;{a.core_idea}&rdquo;</span>
                      </span>
                      {a.complexity_time && <span className="shrink-0 text-sm text-text-secondary tnum">{a.complexity_time}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
            {approaches.length > 3 && (
              <button type="button" onClick={() => setShowAllApproaches((v) => !v)} className={cn(linkCls, "mt-2 min-h-[44px] md:min-h-[32px]")}>
                {showAllApproaches ? "Show fewer" : `See all ${approaches.length}`}
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function stuckLevelWant(level: StuckLevel): string {
  switch (level) {
    case "nudge":
      return "a nudge";
    case "pattern":
      return "a pattern hint";
    case "direction":
      return "direction";
    case "full":
      return "a full explanation";
  }
}
