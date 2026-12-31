"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  deleteCustomList,
  getSheetWithCatalog,
  getSquadProblemStatuses,
  batchSetProblemStatuses,
  shareList,
  stopSharingList,
} from "@/lib/data/sheets";
import { CreateListModal } from "@/components/modals/CreateListModal";
import { OwnList, useOwnList } from "@/components/practice/OwnList";
import { PINNED_SHEETS } from "@/lib/data/sheetProgress";
import { categoryProgress, matchesCategory, type CategoryProgress } from "@/lib/statusMap";
import { SheetSkeleton } from "@/components/skeletons/SheetSkeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSolving } from "@/components/providers/SolvingProvider";
import { ProblemStatusCell } from "@/components/matrix/ProblemStatusCell";
import { logProblemEvents } from "@/lib/data/problemEvents";
import { getSquadMembers, getVerifiedSolvers } from "@/lib/data/squadActivity";
import { getActiveSquadMembers, getMySquads } from "@/lib/data/squads";
import { dataErrorMessage } from "@/lib/data/errors";
import { track } from "@/lib/analytics";
import { toast } from "@/components/ui/Toast";
import { CustomList, ListProblem, Problem, TriState } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { useStatusToggle } from "@/components/practice/useStatusToggle";
import { QuestionRow } from "@/components/matrix/QuestionRow";
import { SquadTable } from "@/components/matrix/SquadTable";
import { Crumbs } from "@/components/learn/Crumbs";
import { Button } from "@/components/ui/Button";
import { Progress, ruled, sheetCls, sheetPad, SwitchTabs } from "@/components/ui/Paper";
import { FilterChips } from "@/components/ui/ProblemRow";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { EmptyState, ErrorCard, Skeleton } from "@/components/ui/States";

const NO_PROBLEMS: ListProblem[] = [];
const NO_SQUADS: NonNullable<CustomList["squads"]> = [];
const NO_CATALOG = new Map<string, Problem>();
const NO_STATUSES: Record<string, TriState> = {};
const NO_VIEWER_VERIFIED: Record<string, boolean> = {};
type StatusFilter = "All" | "Solved" | "Attempted" | "To do";
const STATUS_FILTERS: StatusFilter[] = ["All", "Solved", "Attempted", "To do"];
type Tab = "questions" | "squad";

const h1Cls = "font-display text-[28px]/[34px] font-semibold tracking-[-0.015em] text-text-primary md:text-[34px]";
const linkCls = "text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";
const NO_PROGRESS: CategoryProgress = { total: 0, solved: 0, verified: 0 };

function SheetContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = (params?.slug as string) || "neetcode-150";
  const initialCat = searchParams.get("category");
  const initialTopic = searchParams.get("topic");

  // Filters & State
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [selectedCategory, setSelectedCategory] = useState(initialCat || "All");
  const [selectedTopic, setSelectedTopic] = useState(initialTopic || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});

  const { user, profile } = useAuth();
  const userId = user?.id ?? null;
  const router = useRouter();
  const setParam = (name: string, value: string | null) => {
    const q = new URLSearchParams(searchParams.toString());
    if (value) q.set(name, value);
    else q.delete(name);
    router.replace(q.size ? `?${q}` : window.location.pathname, { scroll: false });
  };
  const setTab = (next: Tab) => setParam("tab", next === "squad" ? "squad" : null);
  const invalidate = useInvalidate();
  const { activeProblem, startSolving } = useSolving();

  useEffect(() => {
    if (initialCat) setSelectedCategory(initialCat);
    if (initialTopic) setSelectedTopic(initialTopic);
  }, [initialCat, initialTopic]);

  const sheetQuery = useCachedQuery(
    slug ? ["sheet-with-catalog", slug] : null,
    () => getSheetWithCatalog(slug),
    { freshForMs: 10 * 60_000 }
  );

  const myStatuses = useStatusToggle();

  const list = sheetQuery.data?.list ?? null;
  const [deleteFailed, setDeleteFailed] = useState(false);
  const removeList = async () => {
    if (!list || !window.confirm(`Delete "${list.title}"? The list goes for everyone who has the link. Your solves stay.`)) return;
    const gone = await deleteCustomList(list.id).catch(() => false);
    setDeleteFailed(!gone);
    if (!gone) return;
    void invalidate("my-lists");
    router.push("/practice/sheets");
  };
  const isMine = !!userId && list?.created_by === userId;
  const sharedWith = list?.squads ?? NO_SQUADS;
  // Which of them the squad tab compares you with.
  const compared =
    sharedWith.find((s) => s.id === searchParams.get("squad")) ?? sharedWith.find((s) => s.id === profile?.active_squad_id) ?? sharedWith[0] ?? null;
  const names = new Intl.ListFormat("en").format(sharedWith.map((s) => s.name));
  const [editing, setEditing] = useState(false);
  const mySquads = useCachedQuery(isMine ? ["my-squads"] : null, () => getMySquads(userId as string, profile?.active_squad_id ?? null)).data?.squads;
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const share = async (squadId: string, on: boolean) => {
    if (!list) return;
    setSharing(true);
    setShareError(null);
    try {
      await (on ? shareList : stopSharingList)(list.id, squadId);
      await invalidate("sheet-with-catalog", "squad-lists");
    } catch (e) {
      setShareError(dataErrorMessage(e, "Couldn't save that. Try again."));
    } finally {
      setSharing(false);
    }
  };
  const about = PINNED_SHEETS.find((s) => s.slug === list?.slug)?.about ?? list?.description;
  const problems = sheetQuery.data?.problems ?? NO_PROBLEMS;
  const catalogBySlug = sheetQuery.data?.catalogBySlug ?? NO_CATALOG;
  const statuses = myStatuses.data ?? NO_STATUSES;

  // A list someone made can hold questions from any site, and is drawn in its own order.
  const own = list?.is_curated === false;
  const mine = useOwnList(problems, own);
  // Other sites' solves are private, so only LeetCode questions can be compared with a squad.
  const squadProblems = own ? mine.leetcode : problems;
  const hasSquad = !own || squadProblems.length > 0;
  const tab: Tab = userId && hasSquad && searchParams.get("tab") === "squad" ? "squad" : "questions";
  const showSquad = tab === "squad";

  // Verified means a LeetCode-sourced solve or revisit event. A solved mark
  // without one stays self-reported.
  const viewerVerifiedQuery = useCachedQuery(
    userId && squadProblems.length > 0 ? ["sheet-verified-solvers", slug] : null,
    async () => {
      const slugs = squadProblems.map((p) => p.title_slug);
      const map = await getVerifiedSolvers(slugs, [userId as string]);
      const rec: Record<string, boolean> = {};
      for (const [s, set] of map) {
        if (set.has(userId as string)) rec[s] = true;
      }
      return rec;
    }
  );

  // Squad tab: the squad the list is shared with, else your active one, and only its members' shared statuses.
  const squadQuery = useCachedQuery(
    userId && showSquad && squadProblems.length > 0 ? ["sheet-squad-table", slug, compared?.id ?? "active"] : null,
    async () => {
      const slugs = squadProblems.map((p) => p.title_slug);
      const members = compared ? (await getSquadMembers(compared.id)).filter((m) => m.id !== userId) : await getActiveSquadMembers();
      const ids = [userId as string, ...members.map((m) => m.id)];
      const [rows, verified] = await Promise.all([
        getSquadProblemStatuses(slugs, ids),
        getVerifiedSolvers(slugs, ids),
      ]);
      const statusByKey: Record<string, "solved" | "attempted"> = {};
      for (const r of rows) statusByKey[`${r.user_id}:${r.problem_slug}`] = r.status;
      return { members, statusByKey, verified };
    }
  );

  const viewerVerified = viewerVerifiedQuery.data ?? NO_VIEWER_VERIFIED;

  const loading = sheetQuery.isLoading || (userId !== null && myStatuses.isLoading) || (own && (mine.query.isLoading || mine.waiting));

  const handleBatchToggleTopic = async (categoryName: string, next: TriState) => {
    const categoryProblems = problems.filter((p) => p.category === categoryName);
    const slugs = categoryProblems.map((p) => p.title_slug);
    const ask =
      next === "solved"
        ? `Mark all ${slugs.length} questions in ${categoryName} solved?`
        : `Clear all ${slugs.length} marks in ${categoryName}? You can't undo this.`;
    if (!window.confirm(ask)) return;

    const snapshot = { ...statuses };
    const optimistic = { ...statuses };
    slugs.forEach((slug) => {
      if (next === "unsolved") delete optimistic[slug];
      else optimistic[slug] = next;
    });
    void myStatuses.setData(optimistic);

    if (!user) return;
    const ok = await batchSetProblemStatuses(user.id, slugs, next);
    if (!ok) {
      void myStatuses.setData(snapshot);
      toast("Couldn't save that. Try again.");
      return;
    }

    // Bulk writes must still land on the timeline: problem_events is the
    // history source of truth (§48), and a batch toggle used to leave zero
    // history rows — so a "solved" mark from the roadmap was invisible to the
    // Daily Battle signals and the problem timeline.
    // Clearing marks is not something they did, so it adds no history.
    if (next !== "unsolved") {
      await logProblemEvents(
        slugs.map((slug) => ({ slug, kind: next === "solved" && snapshot[slug] === "solved" ? "revisited" : next }))
      ).catch(() => {});
    }
    if (next === "solved") {
      track("battle_solved", { via: "roadmap_batch", count: slugs.length });
    }
    void invalidate("problem-history", "home-squad-activity", "pinned-sheet-progress");

    // Celebrate only persisted solves (confetti lazy-loaded at celebration time).
    if (next === "solved") {
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#f3b52f", "#0d7449", "#2b4bb8", "#1f2533"],
        });
      } catch {
        // ignore
      }
    }
  };

  const handleStartSolving = (p: ListProblem) => {
    startSolving({
      id: p.order_index,
      title: p.title,
      slug: p.title_slug,
      difficulty: p.difficulty,
      category: p.category,
    });
  };

  const topicSet = (slug: string): string[] =>
    catalogBySlug.get(slug)?.topics ?? [];

  // "No. 121" is the LeetCode number when the catalog has it, else the
  // sheet position — the same field the search box matches.
  const numberOf = (p: ListProblem): string =>
    catalogBySlug.get(p.title_slug)?.question_id || String(p.order_index);

  const isVerifiedSolve = (slug: string) =>
    statuses[slug] === "solved" && Boolean(viewerVerified[slug]);

  // Metrics across the whole list. A list someone made counts solves from every site, and its levels come from the library.
  const items = own
    ? mine.rows.map((r) => ({ slug: r.key, level: r.level }))
    : problems.map((p) => ({ slug: p.title_slug, level: p.difficulty }));
  const isSolved = (s: string) => (own ? mine.solved(s) : statuses[s] === "solved");
  const totalCount = items.length;
  const solvedCount = items.filter((q) => isSolved(q.slug)).length;
  const verifiedCount = items.filter((q) => isVerifiedSolve(q.slug) || (own && mine.proven(q.slug))).length;
  const byDifficulty = (["Easy", "Medium", "Hard"] as const)
    .map((d) => {
      const all = items.filter((q) => q.level === d);
      return { d, total: all.length, solved: all.filter((q) => isSolved(q.slug)).length };
    })
    .filter((x) => x.total > 0);
  const shownRows = mine.rows.filter((r) => mine.matches(r, statusFilter, searchQuery));

  // Filtered problems
  const filteredProblems = problems.filter((problem) => {
    const status = statuses[problem.title_slug] || "unsolved";
    if (statusFilter === "Solved" && status !== "solved") return false;
    if (statusFilter === "Attempted" && status !== "attempted") return false;
    if (statusFilter === "To do" && status !== "unsolved") return false;

    const matchesCat = matchesCategory(problem.category, selectedCategory);

    const matchesTopic =
      !selectedTopic ||
      topicSet(problem.title_slug).some((t) => t.toLowerCase() === selectedTopic.toLowerCase());

    const matchesSearch =
      problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.title_slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      problem.order_index.toString().includes(searchQuery) ||
      numberOf(problem).includes(searchQuery);

    return matchesCat && matchesTopic && matchesSearch;
  });

  // Category fractions describe the whole category, not the rows the filters leave.
  const progressByCategory = categoryProgress(problems, statuses, isVerifiedSolve);
  const categories = ["All", ...Array.from(new Set(problems.map((p) => p.category)))];
  const categoryNames = categories.filter((c) => c !== "All");

  // Group filtered problems by category
  const problemsByCategory = categoryNames
    .map((cat) => ({
      category: cat,
      problems: filteredProblems.filter((p) => p.category === cat),
    }))
    .filter((group) => group.problems.length > 0);

  // A category gets a pattern-hub link only when the catalog tags one of its
  // problems with exactly that topic — so the link never lands on an empty hub.
  const hubTopicFor = (category: string, rows: ListProblem[]): string | null => {
    const want = category.toLowerCase();
    for (const p of rows) {
      const hit = topicSet(p.title_slug).find((t) => t.toLowerCase() === want);
      if (hit) return hit;
    }
    return null;
  };

  if (loading) return <SheetSkeleton />;
  if ((sheetQuery.error && !sheetQuery.data) || (own && mine.query.error && !mine.query.data) || mine.failed) {
    return (
      <div className="mx-auto max-w-[1040px] py-6">
        <ErrorCard
          message="Couldn't load this list. Check your connection and try again."
          onRetry={() => {
            void sheetQuery.refresh();
            void myStatuses.refresh();
            if (own) {
              void mine.query.refresh();
              mine.retry();
            }
          }}
        />
      </div>
    );
  }

  if (!list) {
    return (
      <div className="mx-auto max-w-[1040px]">
        <EmptyState
          heading="This list isn't here"
          body="The link may be mistyped, or the person who made it deleted it."
          action={<Link href="/practice/sheets" className={cn(linkCls, "inline-flex min-h-[44px] items-center")}>See the lists</Link>}
        />
      </div>
    );
  }

  const title = list.title;
  const filtering = statusFilter !== "All" || selectedCategory !== "All" || searchQuery !== "" || selectedTopic !== "";
  const clearFilters = () => {
    setStatusFilter("All");
    setSelectedCategory("All");
    setSelectedTopic("");
    setSearchQuery("");
  };
  // With nothing filtered, only the first unfinished topic starts open.
  const firstUnfinished = categoryNames.find((c) => {
    const p = progressByCategory.get(c);
    return p != null && p.solved < p.total;
  }) ?? categoryNames[0];
  const isOpen = (category: string) => openTopics[category] ?? (filtering || category === firstUnfinished);

  const shownKeys = new Set(shownRows.map((r) => r.key));
  const ownSquad = squadProblems.filter((p) => shownKeys.has(p.title_slug));
  const squadGroups = own ? (ownSquad.length ? [{ category: "In this list", problems: ownSquad }] : []) : problemsByCategory;
  const noneShown = own ? (showSquad ? !squadGroups.length : !shownRows.length) : !problemsByCategory.length;
  const tabbed = Boolean(userId) && hasSquad;

  const squadData = squadQuery.data;
  const people = squadData
    ? [{ id: userId as string, name: "You", you: true }, ...squadData.members.map((m) => ({ id: m.id, name: m.username, you: false }))]
    : [];

  const questions = (
    <>
      {problemsByCategory.map((group) => {
        const progress = progressByCategory.get(group.category) ?? NO_PROGRESS;
        const open = isOpen(group.category);
        const hubTopic = hubTopicFor(group.category, group.problems);
        const panel = `topic-${group.category.replace(/\W+/g, "-")}`;
        return (
          <section key={group.category} aria-label={group.category} className="border-b border-hairline">
            <h2>
              <button
                type="button"
                onClick={() => setOpenTopics((prev) => ({ ...prev, [group.category]: !open }))}
                aria-expanded={open}
                aria-controls={panel}
                className="flex min-h-[56px] w-full items-center gap-3 py-3 text-left"
              >
                <ChevronRight className={cn("h-4 w-4 shrink-0 text-text-tertiary transition-transform", open && "rotate-90")} aria-hidden />
                <span className="type-title min-w-0 flex-1 text-text-primary">{group.category}</span>
                <span className="shrink-0 text-sm text-text-secondary tnum">
                  {progress.solved} of {progress.total}
                </span>
              </button>
            </h2>
            {open && (
              <div id={panel} className="pb-4 sm:pl-7">
                {hubTopic && (
                  <Link href={`/patterns/${encodeURIComponent(hubTopic)}`} className={cn(linkCls, "mb-2 inline-flex min-h-[44px] items-center md:min-h-0")}>
                    About {group.category}
                  </Link>
                )}
                <ul className={ruled}>
                  {group.problems.map((problem) => {
                    const status = statuses[problem.title_slug] || "unsolved";
                    const verified = Boolean(viewerVerified[problem.title_slug]);
                    return (
                      <QuestionRow
                        key={problem.id}
                        lead={
                          <ProblemStatusCell
                            status={status}
                            verified={verified}
                            onToggle={(next) => myStatuses.toggle(problem.title_slug, next)}
                            size="sm"
                            slug={problem.title_slug}
                          />
                        }
                        slug={problem.title_slug}
                        title={problem.title}
                        difficulty={problem.difficulty}
                        detail={
                          <>
                            <span className="tnum">No. {numberOf(problem)}</span>
                            {status === "solved" && <span>{verified ? "Verified on LeetCode" : "Marked by you"}</span>}
                            {status === "attempted" && <span>Attempted</span>}
                          </>
                        }
                        action={
                          activeProblem?.slug === problem.title_slug
                            ? "Solving"
                            : status === "solved"
                              ? "Practise"
                              : status === "attempted"
                                ? "Resume"
                                : "Start"
                        }
                        onAction={() => handleStartSolving(problem)}
                      />
                    );
                  })}
                </ul>
                {/* Bulk marking is tucked away: it is weak proof and hard to undo. */}
                <details className="mt-2">
                  <summary className="flex min-h-[44px] cursor-pointer items-center text-sm text-text-secondary md:min-h-[32px]">
                    Mark the whole topic
                  </summary>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button variant="secondary" className="min-h-[44px] md:min-h-0" onClick={() => handleBatchToggleTopic(group.category, "solved")}>
                      Mark all {progress.total} solved
                    </Button>
                    <Button variant="ghost" className="min-h-[44px] md:min-h-0" onClick={() => handleBatchToggleTopic(group.category, "unsolved")}>
                      Clear all {progress.total} marks
                    </Button>
                  </div>
                </details>
              </div>
            )}
          </section>
        );
      })}
    </>
  );

  return (
    <div className="mx-auto max-w-[1040px] space-y-5">
      <header>
        <Crumbs trail={[["Practice", "/practice"], ["Lists", "/practice/sheets"]]} />
        <h1 className={h1Cls}>{title}</h1>
        {about && <p className="mt-1 max-w-[62ch] text-[15px] leading-6 text-text-secondary">{about}</p>}
        <p className="mt-2 text-sm leading-5 text-text-secondary tnum">
          <span className="font-semibold text-text-primary">
            {solvedCount} of {totalCount} solved
          </span>
          {solvedCount > 0 && `, ${verifiedCount} ${own ? "confirmed by the site" : "verified on LeetCode"}`}
          {byDifficulty.length > 0 && `. ${byDifficulty.map((x) => `${x.d} ${x.solved}/${x.total}`).join(", ")}`}
        </p>
        <Progress value={solvedCount} total={totalCount} label={`${title} progress`} className="mt-2 max-w-[420px]" />
        {sharedWith.length > 0 && !isMine && (
          <p className="mt-2 text-sm leading-5 text-text-secondary [overflow-wrap:anywhere]">
            {sharedWith[0].by} shared this with {names}.
          </p>
        )}
        {isMine && mySquads && (
          <div className="mt-3 text-sm leading-5 text-text-secondary">
            {sharedWith.length > 0 && (
              <>
                <ul>
                  {sharedWith.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center gap-x-2">
                      <span className="[overflow-wrap:anywhere]">
                        Shared with <strong className="font-semibold text-text-primary">{s.name}</strong>
                      </span>
                      <Button variant="ghost" className="min-h-[44px] md:min-h-0" aria-label={`Stop sharing with ${s.name}`} disabled={sharing} onClick={() => void share(s.id, false)}>
                        Stop sharing
                      </Button>
                    </li>
                  ))}
                </ul>
                <p className="max-w-[62ch]">
                  Everyone in {sharedWith.length === 1 ? "it" : "these squads"} can find this list
                  {!hasSquad ? ". Only solves on LeetCode are shown to a squad, and this list has none." : squadProblems.length < problems.length ? " and see who solved the LeetCode questions." : " and see who solved what."}
                </p>
              </>
            )}
            {mySquads.length > sharedWith.length && (
              <>
                <div className="mt-2 flex flex-wrap gap-2">
                  {mySquads
                    .filter((s) => !sharedWith.some((w) => w.id === s.id))
                    .map((s) => (
                      <Button key={s.id} variant="secondary" className="h-auto min-h-[44px] max-w-full py-2 [overflow-wrap:anywhere] md:min-h-10" disabled={sharing} onClick={() => void share(s.id, true)}>
                        Share with {s.name}
                      </Button>
                    ))}
                </div>
                <p className="mt-1">Everyone in the squad gets an alert.</p>
              </>
            )}
            {!mySquads.length && (
              <Link href="/squad" className={cn(linkCls, "inline-flex min-h-[44px] items-center md:min-h-0")}>
                Make or join a squad to share this list
              </Link>
            )}
          </div>
        )}
        {shareError && (
          <p role="alert" className="mt-2 text-sm text-error">
            {shareError}
          </p>
        )}
        {isMine && (
          <p className="mt-2 flex flex-wrap items-center gap-x-4 text-sm leading-5 text-text-secondary">
            Anyone with the link can open this list.
            <button type="button" onClick={() => setEditing(true)} className={cn(linkCls, "inline-flex min-h-[44px] items-center")}>
              Edit this list
            </button>
            <button type="button" onClick={() => void removeList()} className="inline-flex min-h-[44px] items-center font-semibold text-error underline-offset-[3px] hover:underline">
              {deleteFailed ? "Couldn't delete it. Try again" : "Delete this list"}
            </button>
          </p>
        )}
        {list && isMine && (
          <CreateListModal
            isOpen={editing}
            edit={{ list, problems, shown: mine.rows }}
            onClose={() => setEditing(false)}
            onSaved={() => void invalidate("sheet-with-catalog", "my-lists", "squad-lists")}
          />
        )}
      </header>

      <div>
        {tabbed && (
          <SwitchTabs<Tab>
            label="View"
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "questions", label: "Questions", hint: `${totalCount} in this list` },
              { value: "squad", label: "With your squad", hint: "Who solved what" },
            ]}
          />
        )}
        <div
          className={cn(tabbed ? sheetCls : "rounded-lg border border-hairline-strong bg-surface shadow-lifted", sheetPad)}
          role={tabbed ? "tabpanel" : undefined}
          id={tabbed ? `panel-${tab}` : undefined}
          aria-labelledby={tabbed ? `tab-${tab}` : undefined}
        >
          {totalCount === 0 ? (
            <EmptyState
              heading="No questions in this list"
              body={mine.unknown && own ? `We no longer know the ${mine.unknown === 1 ? "question" : `${mine.unknown} questions`} in this list.` : isMine ? "Press Edit this list to add some." : "Pick another list to practise."}
              action={<Link href="/practice/sheets" className={linkCls}>All lists</Link>}
            />
          ) : (
            <>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title or number"
                  aria-label="Search this list"
                  className="h-11 w-full rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-tertiary md:h-10 md:max-w-[320px]"
                />
                <FilterChips label="Filter by status" options={STATUS_FILTERS} value={statusFilter} onChange={(v) => setStatusFilter(v as StatusFilter)} />
              </div>
              {!own && (selectedCategory !== "All" || selectedTopic) && (
                <p className="mt-3 text-sm text-text-secondary">
                  Showing {[selectedCategory !== "All" && selectedCategory, selectedTopic].filter(Boolean).join(", ")}.{" "}
                  <button type="button" onClick={clearFilters} className={cn(linkCls, "min-h-[44px] md:min-h-0")}>
                    Show all topics
                  </button>
                </p>
              )}
              <div className="mt-5">
                {showSquad && sharedWith.length > 1 && (
                  <SegmentedControl
                    label="Squad"
                    wrap
                    className="mb-3 w-fit max-w-full"
                    value={compared.id}
                    onChange={(id) => setParam("squad", id)}
                    options={sharedWith.map((s) => ({ value: s.id, label: s.name }))}
                  />
                )}
                {showSquad && squadProblems.length < problems.length && (
                  <p className="mb-3 text-sm text-text-secondary">Questions from other sites aren&apos;t here, because those solves are private.</p>
                )}
                {noneShown ? (
                  <EmptyState
                    heading="No questions match"
                    body="Try a different search or clear the filters."
                    action={
                      <Button variant="secondary" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                ) : tab === "questions" ? (
                  own ? (
                    <OwnList rows={shownRows} unknown={mine.unknown} />
                  ) : (
                    <div className="border-t border-hairline">{questions}</div>
                  )
                ) : squadQuery.error && !squadData ? (
                  <ErrorCard message="Couldn't load squad progress." onRetry={() => void squadQuery.refresh()} />
                ) : !squadData ? (
                  <Skeleton className="h-64 w-full" />
                ) : squadData.members.length === 0 ? (
                  <EmptyState
                    heading="No squadmates yet"
                    body="Join a squad, or invite someone to yours, to see who solved what."
                    action={<Link href="/squad" className={linkCls}>Go to Squad</Link>}
                  />
                ) : (
                  <SquadTable
                    people={people}
                    groups={squadGroups}
                    // Your own column follows the live marks, not the cached squad read.
                    statusOf={(id, s) => (id === userId ? statuses[s] : squadData.statusByKey[`${id}:${s}`]) ?? "unsolved"}
                    isVerified={(id, s) => Boolean(squadData.verified.get(s.toLowerCase())?.has(id))}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SheetPage() {
  return (
    <Suspense fallback={<SheetSkeleton />}>
      <SheetContent />
    </Suspense>
  );
}
