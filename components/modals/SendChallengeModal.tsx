"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { ModalShell } from "@/components/ui/ModalShell";
import { Button } from "@/components/ui/Button";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { ruled } from "@/components/ui/Paper";
import { useInviteLink } from "@/components/squad/InviteLink";
import { slugifyTitle } from "@/lib/slug";
import { cn } from "@/lib/utils";
import { createSuggestion } from "@/lib/data/suggestions";
import { getCatalogBySlugs, searchCatalogProblems } from "@/lib/data/problems";
import { getLatestBattle } from "@/lib/data/battles";
import { logFeedEvent } from "@/lib/data/feed";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Difficulty, Problem, Suggestion } from "@/types/database";
import { track } from "@/lib/analytics";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const NOTE_MAX = 349;
const NO_PROBLEMS: Problem[] = [];

function parseMmSs(v: string): number | null {
  const m = v.trim().match(/^(?:(\d+):)?([0-5]?\d)$/);
  if (!m) return null;
  const mins = m[1] ? parseInt(m[1], 10) : 0;
  return mins * 60 + parseInt(m[2], 10);
}

function fmtTime(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

interface PickedProblem {
  title: string;
  slug: string;
  difficulty: Difficulty;
  /** Catalog question number / first topic; null until (or unless) the catalog knows it. */
  number: string | null;
  pattern: string | null;
  /** False for a title typed in by hand: then the difficulty is the sender's pick. */
  fromCatalog: boolean;
}

type Field = "who" | "question" | "time" | "form";

/**
 * "New challenge" form (a bottom sheet on phones): who, which question, an
 * optional time to beat, a message and a last date. Errors sit by their field.
 */
export function SendChallengeModal({
  mates,
  initialTo,
  initialProblem,
  initialBeatSec,
  passParent,
  onClose,
  onSent,
}: {
  /** Everyone in your squads (getSquadMates): a challenge goes to one of them. */
  mates: { id: string; username: string }[];
  initialTo?: string;
  initialProblem?: { slug: string; title: string; difficulty: Difficulty };
  initialBeatSec?: number | null;
  passParent?: Suggestion | null;
  onClose: () => void;
  onSent: (s: Suggestion) => void;
}) {
  const { user, profile } = useAuth();
  // A link can name someone who isn't in your squads. Then nobody is picked, so
  // the challenge can't go to the wrong person.
  const outsider = !!initialTo && !mates.some((m) => m.id === initialTo);
  const [targetUserId, setTargetUserId] = useState(outsider ? "" : initialTo ?? mates[0]?.id ?? "");
  const squadId = profile?.active_squad_id ?? null;
  const invite = useInviteLink(squadId);
  const seed = passParent
    ? { title: passParent.problem_title, slug: passParent.problem_slug, difficulty: passParent.difficulty }
    : initialProblem?.title
      ? initialProblem
      : null;
  const [problem, setProblem] = useState<PickedProblem | null>(
    seed ? { ...seed, number: null, pattern: null, fromCatalog: !!seed.slug } : null
  );
  const invalidate = useInvalidate();
  const [picking, setPicking] = useState(!seed);
  const [query, setQuery] = useState("");

  const [beatTime, setBeatTime] = useState(initialBeatSec != null);
  const [myTime, setMyTime] = useState(initialBeatSec != null ? fmtTime(initialBeatSec) : "");
  const [timeHint, setTimeHint] = useState<string | null>(null);
  // A pass starts with an empty note: the forwarded hint was written by someone else.
  const [note, setNote] = useState("");
  const [hideNote, setHideNote] = useState(false);
  const [deadline, setDeadline] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createError, setCreateError] = useState<{ field: Field; text: string } | null>(null);
  const [isMac, setIsMac] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const seedSlug = seed?.slug ?? "";
  // Catalog facts (No. and pattern) for a prefilled problem. Decoration only:
  // a failed lookup leaves them off rather than guessing.
  const seedCatalogQuery = useCachedQuery(
    seedSlug ? ["catalog-by-slugs", seedSlug] : null,
    () => getCatalogBySlugs([seedSlug]),
    { freshForMs: 10 * 60_000 }
  );
  const seedCatalogRow = seedCatalogQuery.data?.[0];
  useEffect(() => {
    if (!seedCatalogRow) return;
    setProblem((p) =>
      p && p.slug === seedCatalogRow.title_slug
        ? { ...p, number: String(seedCatalogRow.question_id), pattern: seedCatalogRow.topics?.[0] ?? null, fromCatalog: true }
        : p
    );
  }, [seedCatalogRow]);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent));
    // A fresh composer starts at the problem search, but only where focusing
    // won't throw a phone keyboard over the sheet.
    if (!seedSlug && window.matchMedia("(min-width: 768px)").matches) searchRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on open
  }, []);

  // Debounced catalog search while the picker is open.
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    if (!picking) {
      setDebouncedQuery("");
      return;
    }
    const q = query.trim();
    if (q.length < 2) {
      setDebouncedQuery("");
      return;
    }
    const t = setTimeout(() => setDebouncedQuery(q), 250);
    return () => clearTimeout(t);
  }, [query, picking]);

  const searchQuery = useCachedQuery(
    picking && debouncedQuery.length >= 2 ? ["search-catalog-problems", debouncedQuery, 6] : null,
    () => searchCatalogProblems(debouncedQuery, 6),
    { freshForMs: 10 * 60_000 }
  );
  const results = searchQuery.data ?? NO_PROBLEMS;
  const searching = searchQuery.isLoading;
  const searchError = searchQuery.error ? "Search failed. Try again, or use the name as typed." : null;

  const latestBattleQuery = useCachedQuery(
    beatTime && problem?.slug ? ["latest-battle", problem.slug] : null,
    () => getLatestBattle(problem!.slug)
  );

  useEffect(() => {
    if (createError) errorRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [createError]);

  const senderSecs = beatTime ? parseMmSs(myTime) : null;
  const title = passParent ? "Pass it on" : "New challenge";
  const subtitle = passParent
    ? `You're passing on ${passParent.from_profile?.username ? `@${passParent.from_profile.username}` : "a squad mate"}'s challenge.`
    : "Send a question to someone in your squad.";

  const choose = (p: Problem) => {
    setProblem({
      title: p.title,
      slug: p.title_slug,
      difficulty: p.difficulty,
      number: String(p.question_id),
      pattern: p.topics?.[0] ?? null,
      fromCatalog: true,
    });
    setPicking(false);
    setQuery("");
    setTimeHint(null);
  };

  const chooseTyped = () => {
    const t = query.trim();
    if (!t) return;
    setProblem({
      title: t,
      slug: slugifyTitle(t),
      difficulty: problem?.difficulty ?? "Medium",
      number: null,
      pattern: null,
      fromCatalog: false,
    });
    setPicking(false);
    setQuery("");
    setTimeHint(null);
  };

  const fillLatest = async () => {
    if (!problem?.slug) return;
    const latest = latestBattleQuery.data ?? (await latestBattleQuery.refresh().catch(() => null));
    if (latest?.duration_sec != null) {
      setMyTime(fmtTime(latest.duration_sec));
      setTimeHint("Your latest time on this question.");
    } else {
      setTimeHint("You have no timed solve on this question yet.");
    }
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || submitting) return;
    if (!problem || !problem.title.trim()) {
      setCreateError({ field: "question", text: "Pick a question." });
      return;
    }
    if (!targetUserId) {
      setCreateError({ field: "who", text: "Pick someone to challenge." });
      return;
    }
    if (targetUserId === user.id) {
      setCreateError({ field: "who", text: "Pick a squad mate, not yourself." });
      return;
    }
    setSubmitting(true);
    setCreateError(null);
    const problemTitle = problem.title;
    const difficulty = problem.difficulty;
    try {
      const slug = (problem.slug.trim().toLowerCase() || slugifyTitle(problemTitle)).slice(0, 80);
      if (beatTime && senderSecs == null) {
        setCreateError({ field: "time", text: "Write your time like 12:30, or turn off the time to beat." });
        setSubmitting(false);
        return;
      }
      const res = await createSuggestion({
        fromUser: user.id,
        toUser: targetUserId,
        problemTitle: problemTitle.trim(),
        problemSlug: slug,
        difficulty,
        message: note.trim(),
        senderTimeSec: senderSecs,
        beatTime,
        deadlineAt: deadline ? new Date(deadline + "T23:59:59").toISOString() : null,
        parentId: passParent?.id ?? null,
        spoiler: hideNote,
      });

      if (res.ok) {
        track("challenge_sent", { problem_slug: slug, beat_time: beatTime, pass: !!passParent });
        logFeedEvent({
          eventType: "challenge",
          squadId: profile?.active_squad_id ?? null,
          problemTitle: problemTitle.trim(),
          problemSlug: slug,
          difficulty,
          objectId: res.suggestion.id,
          metadata: passParent ? { parent_id: passParent.id } : {},
        }).catch(() => {});
        await invalidate("suggestions", "incoming-suggestion-count", "first-incoming-challenge", "recent-feed");
        onSent(res.suggestion);
        onClose();
        try {
          const confetti = (await import("canvas-confetti")).default;
          confetti({
            particleCount: 60,
            spread: 60,
            origin: { y: 0.8 },
            colors: ["#f3b52f", "#0d7449", "#2b4bb8", "#1f2533"],
          });
        } catch {
          // ignore
        }
      } else if (res.reason === "duplicate") {
        setCreateError({ field: "question", text: "They already have an open challenge for this question." });
      } else if (res.reason === "invalid") {
        setCreateError({ field: "question", text: "Check the question name, and keep the message under 2000 characters." });
      } else {
        setCreateError({ field: "form", text: "Couldn't send the challenge. Please try again." });
      }
    } catch {
      setCreateError({ field: "form", text: "Couldn't send the challenge. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const labelCls = "text-[15px] font-semibold leading-6 text-text-primary";
  const fieldCls =
    "rounded-md border border-hairline-strong bg-surface text-[15px] text-text-primary placeholder:text-text-tertiary";
  const linkCls =
    "inline-flex min-h-[44px] cursor-pointer items-center text-left text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-8";
  const errorFor = (field: Field) =>
    createError?.field === field && (
      <p ref={errorRef} role="alert" className="text-sm leading-5 text-error">
        {createError.text}
      </p>
    );

  return (
    <ModalShell
      label={title}
      onClose={onClose}
      variant="sheet"
      // Above the shell's battle dock and phone tab bar, like the other composers.
      zIndexClass="z-300"
      maxWidthClass="max-w-[560px]"
      panelClassName="flex max-h-[92dvh] flex-col overflow-hidden p-0 md:max-h-[calc(100dvh-2rem)]"
    >
      <form
        ref={formRef}
        onSubmit={send}
        noValidate
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            formRef.current?.requestSubmit();
          }
        }}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex items-start justify-between gap-3 border-b border-hairline-strong px-4 pb-4 pt-6 md:px-6 md:pt-5">
          <div className="min-w-0">
            <h2 className="type-title text-text-primary">{title}</h2>
            <p className="mt-0.5 text-sm leading-5 text-text-secondary wrap-anywhere">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:bg-surface-overlay hover:text-text-primary"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 md:px-6">
          {/* Who */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ch-to" className={labelCls}>
              Who
            </label>
            <select id="ch-to" value={targetUserId} onChange={(e) => setTargetUserId(e.target.value)} className={cn(fieldCls, "h-11 w-full px-3")}>
              {!targetUserId && <option value="">{mates.length === 0 ? "No squad mates yet" : "Pick a squad mate"}</option>}
              {mates.map((m) => (
                <option key={m.id} value={m.id}>
                  @{m.username}
                </option>
              ))}
            </select>
            {errorFor("who")}
            {outsider && !targetUserId && (
              <p className="text-sm leading-5 text-text-secondary">The person you picked isn&apos;t in your squads.</p>
            )}
            <div className="flex flex-wrap items-center gap-x-2 text-sm leading-5 text-text-secondary">
              Friend not here yet?
              {squadId && (invite.link || !invite.query.error) ? (
                <button type="button" onClick={() => void invite.copy()} disabled={!invite.link} className={linkCls}>
                  {invite.copied ? "Copied" : "Copy your squad link"}
                </button>
              ) : (
                <Link href="/squad" className={linkCls}>
                  {squadId ? "Open your squad" : "Start a squad"}
                </Link>
              )}
            </div>
            {invite.copied === false && invite.link && (
              <p role="alert" className="text-sm leading-5 text-text-secondary">
                Couldn&apos;t copy it. This is the link:{" "}
                <span className="select-all break-all text-text-primary">
                  {window.location.origin}
                  {invite.link.path}
                </span>
              </p>
            )}
          </div>

          {/* Question */}
          <div className="flex flex-col gap-1.5">
            <span id="ch-problem-label" className={labelCls}>
              Which question
            </span>
            {picking ? (
              <div>
                <input
                  id="ch-problem"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !(e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      if (results[0]) choose(results[0]);
                      else chooseTyped();
                    }
                  }}
                  ref={searchRef}
                  autoComplete="off"
                  aria-labelledby="ch-problem-label"
                  placeholder="Search by name or number"
                  className={cn(fieldCls, "h-11 w-full px-3")}
                />
                {results.length > 0 && (
                  <ul className={cn("mt-2", ruled)} aria-label="Matching questions">
                    {results.map((r) => (
                      <li key={r.title_slug}>
                        <button
                          type="button"
                          onClick={() => choose(r)}
                          className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 text-left hover:bg-surface-overlay"
                        >
                          <span className="w-10 shrink-0 text-sm text-text-secondary tnum">{r.question_id}</span>
                          <span className="min-w-0 flex-1 truncate text-[15px] text-text-primary">{r.title}</span>
                          <DifficultyBadgeNew difficulty={r.difficulty} size="sm" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {(searching || searchError || (query.trim().length >= 2 && results.length === 0)) && (
                  <p role="status" className="pt-2 text-sm leading-5 text-text-secondary">
                    {searching ? "Searching…" : searchError ?? "No question by that name."}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-4">
                  {query.trim() && (
                    <button type="button" onClick={chooseTyped} className={linkCls}>
                      Use &ldquo;{query.trim()}&rdquo; as typed
                    </button>
                  )}
                  {problem && (
                    <button
                      type="button"
                      onClick={() => {
                        setPicking(false);
                        setQuery("");
                      }}
                      className={linkCls}
                    >
                      Keep {problem.title}
                    </button>
                  )}
                </div>
              </div>
            ) : problem ? (
              <div className="flex items-center justify-between gap-3 border-y border-hairline py-2">
                <div className="min-w-0">
                  <p className="truncate text-[15px] leading-6 text-text-primary">{problem.title}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-secondary">
                    {problem.number && <span className="tnum">Number {problem.number}</span>}
                    {problem.fromCatalog || passParent ? (
                      <DifficultyBadgeNew difficulty={problem.difficulty} size="sm" />
                    ) : (
                      <select
                        aria-label="Difficulty"
                        value={problem.difficulty}
                        onChange={(e) => setProblem((p) => (p ? { ...p, difficulty: e.target.value as Difficulty } : p))}
                        className={cn(fieldCls, "h-11 px-2 md:h-9")}
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    )}
                    {problem.pattern && <PatternChip label={problem.pattern} />}
                  </div>
                </div>
                {!passParent && (
                  <button
                    type="button"
                    onClick={() => {
                      setPicking(true);
                      setQuery("");
                    }}
                    className={cn(linkCls, "shrink-0")}
                  >
                    Change
                  </button>
                )}
              </div>
            ) : null}
            {errorFor("question")}
          </div>

          {/* Time to beat */}
          <div className="flex flex-col gap-1.5">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 md:min-h-0">
              <input type="checkbox" checked={beatTime} onChange={() => setBeatTime((b) => !b)} className="h-4 w-4 accent-text-primary" />
              <span className={labelCls}>Set a time to beat</span>
            </label>
            {beatTime && (
              <div className="flex flex-wrap items-center gap-x-4">
                <input
                  id="ch-time"
                  type="text"
                  value={myTime}
                  onChange={(e) => {
                    setMyTime(e.target.value);
                    setTimeHint(null);
                  }}
                  placeholder="12:30"
                  aria-label="Time to beat, minutes and seconds"
                  className={cn(fieldCls, "h-11 w-28 px-3 tnum")}
                />
                {problem?.slug && (
                  <button type="button" onClick={fillLatest} className={linkCls}>
                    Use my latest
                  </button>
                )}
                {timeHint && <span className="text-sm leading-5 text-text-secondary">{timeHint}</span>}
              </div>
            )}
            {errorFor("time")}
          </div>

          {/* Message */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <label htmlFor="ch-note" className={labelCls}>
                Message (optional)
              </label>
              <span className="text-[13px] text-text-secondary tnum">
                {note.length} / {NOTE_MAX}
              </span>
            </div>
            <textarea
              id="ch-note"
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
              rows={2}
              placeholder="A hint, a cheer, or nothing."
              className={cn(fieldCls, "w-full resize-none px-3 py-2.5 leading-6")}
            />
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm leading-5 text-text-secondary md:min-h-0">
              <input type="checkbox" checked={hideNote} onChange={(e) => setHideNote(e.target.checked)} className="h-4 w-4 accent-text-primary" />
              Hide the message until they finish
            </label>
          </div>

          {/* Until when */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ch-due" className={labelCls}>
              Until when (optional)
            </label>
            <input
              id="ch-due"
              type="date"
              min={todayISO()}
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={cn(fieldCls, "h-11 w-full px-3 tnum sm:w-56")}
            />
          </div>
        </div>

        <div className="border-t border-hairline-strong px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6 md:py-4">
          {errorFor("form")}
          <div className="flex items-center justify-end gap-2">
            <span className="mr-auto hidden text-sm text-text-secondary md:inline">{isMac ? "⌘ Enter" : "Ctrl Enter"} to send</span>
            <Button variant="ghost" type="button" onClick={onClose} className="h-11">
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={submitting} className="h-11 px-5 max-md:flex-1">
              Send the challenge
            </Button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}
