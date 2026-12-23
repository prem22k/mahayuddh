"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { ModalShell } from "@/components/ui/ModalShell";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Avatar } from "@/components/ui/Avatar";
import { ruled } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";
import {
  captionMetadata,
  getChallengeablePeople,
  getMyPublicTeaching,
  getMyShareableBattles,
  getMySolvedProblems,
  getMyVaultResources,
  shareSolvedBattle,
  shareTeaching,
  shareVaultResource,
  type PickablePerson,
  type PickableTeaching,
  type PickableBattle,
} from "@/lib/data/composer";
import { createSuggestion } from "@/lib/data/suggestions";
import { createStuckRequest } from "@/lib/data/stuck";
import { logFeedEvent } from "@/lib/data/feed";
import { useAuth } from "@/components/providers/AuthProvider";
import { dataErrorMessage } from "@/lib/data/errors";
import { formatDuration, titleFromSlug } from "@/lib/format";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { track } from "@/lib/analytics";
import { LEVEL_LABEL, STUCK_LEVELS } from "@/lib/stuckLadder";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const NO_BATTLES: PickableBattle[] = [];
const NO_TEACHING: PickableTeaching[] = [];
const NO_PEOPLE: PickablePerson[] = [];
const NO_PROBLEMS: { slug: string; title: string }[] = [];
const NO_RESOURCES: PickableTeaching[] = [];
const NO_CATALOG_ROWS: Awaited<ReturnType<typeof getCatalogBySlugs>> = [];

/**
 * The structured composer (Step 21, Bible §18, §64).
 *
 * Five tiles create something, one tile is Discuss. The plan says each tile
 * "creates correct underlying object + feed event", and the first version just
 * linked to wherever the object gets created — which asks the reader to
 * remember the shape of five different screens.
 *
 * Two rules the tiles follow:
 *
 *   - A tile never offers an object that would be published without consent. The
 *     Teach picker only lists public approaches and primers; the Challenge
 *     picker only lists your solved problems; Share resource only lists your own.
 *   - Ownership is re-checked at write time, not trusted from the picker. Ids
 *     arrive from the client, so "is this your battle?" is answered by the
 *     database at insert rather than by what the dropdown showed.
 */

type Tile = "solve" | "teach" | "challenge" | "stuck" | "resource" | "discuss";

const TILES: { id: Tile; label: string }[] = [
  { id: "solve", label: "Share a solve" },
  { id: "teach", label: "Teach" },
  { id: "challenge", label: "Challenge" },
  { id: "stuck", label: "Ask for help" },
  { id: "resource", label: "Share a resource" },
  { id: "discuss", label: "Start a discussion" },
];

const TILE_BLURB: Record<Exclude<Tile, "discuss">, string> = {
  solve: "Pick a question you solved.",
  teach: "Puts a public approach or lesson in the feed.",
  challenge: "Pick someone in your squad and a question.",
  stuck: "Pick a question and how much help you want. Nobody may answer with more.",
  resource: "Pick something you saved in your vault.",
};

/** "today" / "yesterday" / "Sat" / "12 Oct" for a battle's start. */
function dayLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(new Date()) - startOf(d)) / 86_400_000);
  if (diff <= 0) return "today";
  if (diff === 1) return "yesterday";
  if (diff < 7) return d.toLocaleDateString("en-GB", { weekday: "short" });
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

const sectionLabelCls = "text-[15px] font-semibold leading-6 text-text-primary";

const fieldCls =
  "w-full min-h-[44px] rounded-md border border-hairline-strong bg-well px-3 py-2 text-[15px] leading-6 text-text-primary placeholder:text-text-tertiary focus:border-text-tertiary";

export function FeedComposer({
  onClose,
  onPosted,
  onDiscuss,
  squadName = null,
}: {
  onClose: () => void;
  onPosted: () => void;
  /** Discuss has its own modal; the tile hands off rather than duplicating it. */
  onDiscuss: () => void;
  /** Active squad's display name, for the audience note. */
  squadName?: string | null;
}) {
  const { profile, user } = useAuth();
  const router = useRouter();
  const invalidate = useInvalidate();
  const squadId = profile?.active_squad_id ?? null;

  const [tile, setTile] = useState<Tile>("solve");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [audience, setAudience] = useState<"squad" | "everyone">("squad");

  const battlesQuery = useCachedQuery(
    tile === "solve" ? ["my-shareable-battles"] : null,
    getMyShareableBattles
  );
  const battles = battlesQuery.data ?? NO_BATTLES;

  const teachingQuery = useCachedQuery(
    tile === "teach" ? ["my-public-teaching"] : null,
    getMyPublicTeaching
  );
  const teaching = teachingQuery.data ?? NO_TEACHING;

  const resourcesQuery = useCachedQuery(
    tile === "resource" ? ["my-vault-resources"] : null,
    getMyVaultResources
  );
  const resources = resourcesQuery.data ?? NO_RESOURCES;

  const peopleQuery = useCachedQuery(
    tile === "challenge" ? ["challengeable-people", squadId] : null,
    () => getChallengeablePeople(squadId)
  );
  const people = peopleQuery.data ?? NO_PEOPLE;

  const problemsQuery = useCachedQuery(
    tile === "challenge" || tile === "stuck" ? ["my-solved-problems"] : null,
    getMySolvedProblems
  );
  const problems = problemsQuery.data ?? NO_PROBLEMS;

  const battleSlugs = useMemo(
    () => Array.from(new Set(battles.slice(0, 5).map((b) => b.problem_slug))).sort(),
    [battles]
  );
  const battleMetaQuery = useCachedQuery(
    battleSlugs.length > 0 ? ["catalog-by-slugs", battleSlugs.join(",")] : null,
    () => getCatalogBySlugs(battleSlugs),
    { freshForMs: 10 * 60_000 }
  );
  const battleMetaRows = battleMetaQuery.data ?? NO_CATALOG_ROWS;
  const battleMeta = useMemo(
    () =>
      new Map(
        battleMetaRows.map((r) => [
          r.title_slug,
          { title: r.title, number: r.question_id ? String(r.question_id) : null },
        ])
      ),
    [battleMetaRows]
  );
  const battleTitle = useCallback(
    (slug: string) => battleMeta.get(slug)?.title ?? titleFromSlug(slug),
    [battleMeta]
  );

  const tileLoading =
    (tile === "solve" && battlesQuery.isLoading) ||
    (tile === "teach" && teachingQuery.isLoading) ||
    (tile === "resource" && resourcesQuery.isLoading) ||
    (tile === "challenge" && (peopleQuery.isLoading || problemsQuery.isLoading)) ||
    (tile === "stuck" && problemsQuery.isLoading);

  const queryError =
    (tile === "solve" && battlesQuery.error) ||
    (tile === "teach" && teachingQuery.error) ||
    (tile === "resource" && resourcesQuery.error) ||
    (tile === "challenge" && (peopleQuery.error || problemsQuery.error)) ||
    (tile === "stuck" && problemsQuery.error) ||
    null;
  const displayError =
    error ?? (queryError ? dataErrorMessage(queryError, "Couldn't load your options.") : null);

  // Per-tile form state.
  const [pickedBattle, setPickedBattle] = useState<string>("");
  const [pickedTeach, setPickedTeach] = useState<string>("");
  const [pickedPerson, setPickedPerson] = useState<string>("");
  const [pickedProblem, setPickedProblem] = useState<string>("");
  const [pickedResource, setPickedResource] = useState<string>("");
  const [level, setLevel] = useState<string>("nudge");
  const [myTimeSec, setMyTimeSec] = useState<string>("");

  // A callback rather than a plain function: the submit handlers are callbacks
  // too, and leaving this out of their deps is a lint warning rather than a
  // stated rule.
  const finish = useCallback(
    (message: string) => {
      setNote(message);
      track("composer_posted", { tile: tile ?? "unknown" });
      onPosted();
      setTimeout(onClose, 900);
    },
    [tile, onPosted, onClose]
  );

  const submitSolve = useCallback(async () => {
    const battle = battles.find((b) => b.id === pickedBattle);
    if (!battle) return;
    setBusy(true);
    setError(null);
    try {
      const res = await shareSolvedBattle(battle, caption);
      if (!res.ok) {
        setError(res.error ?? "Couldn't share that.");
        return;
      }
      void invalidate("ranked-feed", "recent-feed", "home-squad", "squad-pulse");
      finish(`Shared ${battle.problem_slug.replace(/-/g, " ")}.`);
    } finally {
      setBusy(false);
    }
  }, [battles, pickedBattle, caption, finish, invalidate]);

  const submitTeach = useCallback(async () => {
    const item = teaching.find((t) => t.id === pickedTeach);
    if (!item) return;
    setBusy(true);
    setError(null);
    try {
      const res = await shareTeaching(item, audience === "squad" ? squadId : null, caption);
      if (!res.ok) {
        setError(res.error ?? "Couldn't share that.");
        return;
      }
      void invalidate("ranked-feed", "recent-feed", "home-squad", "my-public-teaching", "squad-pulse");
      finish(`Shared ${item.label}.`);
    } finally {
      setBusy(false);
    }
  }, [teaching, pickedTeach, squadId, audience, caption, finish, invalidate]);

  const submitChallenge = useCallback(async () => {
    const person = people.find((p) => p.id === pickedPerson);
    const problem = problems.find((p) => p.slug === pickedProblem);
    if (!person || !problem || !user) return;
    setBusy(true);
    setError(null);
    try {
      const secs = myTimeSec.trim() === "" ? null : Number(myTimeSec);
      const res = await createSuggestion({
        fromUser: user.id,
        toUser: person.id,
        problemSlug: problem.slug,
        problemTitle: problem.title,
        difficulty: "Medium",
        senderTimeSec: secs != null && Number.isFinite(secs) ? secs : null,
        beatTime: secs != null && Number.isFinite(secs),
      });
      if (!res.ok) {
        setError(
          res.reason === "duplicate"
            ? "There is already an open challenge on that question between you two."
            : res.reason === "invalid"
              ? "That challenge won't work. Check the question and your time."
              : "Couldn't send that challenge. Retry."
        );
        return;
      }
      // §64: the feed points at the challenge, it does not copy its text.
      await logFeedEvent({
        eventType: "challenge",
        squadId: audience === "squad" ? squadId : null,
        problemSlug: problem.slug,
        problemTitle: problem.title,
        objectType: "suggestion",
        objectId: res.suggestion?.id ?? null,
        metadata: captionMetadata({}, caption),
      });
      void invalidate(
        "suggestions",
        "first-incoming-challenge",
        "incoming-suggestion-count",
        "challenges-for-slug",
        "ranked-feed",
        "recent-feed",
        "home-squad",
        "squad-pulse"
      );
      finish(`Challenged @${person.username} with ${problem.title}.`);
    } finally {
      setBusy(false);
    }
  }, [people, problems, pickedPerson, pickedProblem, myTimeSec, user, squadId, audience, caption, finish, invalidate]);

  const submitStuck = useCallback(async () => {
    const problem = problems.find((p) => p.slug === pickedProblem);
    if (!problem) return;
    setBusy(true);
    setError(null);
    try {
      const res = await createStuckRequest({
        problemSlug: problem.slug,
        level: level as Parameters<typeof createStuckRequest>[0]["level"],
        visibility: audience === "squad" && squadId ? "squad" : "public",
        squadId: audience === "squad" ? squadId : null,
        problemTitle: problem.title,
        caption,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      // createStuckRequest writes the feed row; logging here too doubled it.
      void invalidate("ranked-feed", "recent-feed", "home-squad", "squad-pulse");
      finish("Asked for help.");
    } finally {
      setBusy(false);
    }
  }, [problems, pickedProblem, level, squadId, audience, caption, finish, invalidate]);

  const submitResource = useCallback(async () => {
    const item = resources.find((r) => r.id === pickedResource);
    if (!item) return;
    setBusy(true);
    setError(null);
    try {
      const res = await shareVaultResource(item, audience === "squad" ? squadId : null, caption);
      if (!res.ok) {
        setError(res.error ?? "Couldn't share that.");
        return;
      }
      void invalidate("ranked-feed", "recent-feed", "home-squad", "my-vault-resources", "squad-pulse");
      finish(`Shared ${item.label}.`);
    } finally {
      setBusy(false);
    }
  }, [resources, pickedResource, squadId, audience, caption, finish, invalidate]);


  const picker = useMemo(() => {
    const empty = (msg: string, cta?: { label: string; href: string }) => (
      <div className="border-y border-hairline py-3">
        <p className="text-sm leading-5 text-text-secondary">{msg}</p>
        {cta && (
          <button
            type="button"
            onClick={() => {
              onClose();
              router.push(cta.href);
            }}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
          >
            {cta.label}
          </button>
        )}
      </div>
    );

    if (tileLoading) {
      return <p className="border-y border-hairline py-3 text-sm text-text-secondary">Loading options…</p>;
    }

    const radioRow = (
      id: string,
      selected: boolean,
      onPick: () => void,
      title: string,
      meta: React.ReactNode,
      opts: { badge?: React.ReactNode; number?: string | null; aside?: string } = {}
    ) => (
      <button
        key={id}
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onPick}
        className={cn(
          "flex min-h-[44px] w-full cursor-pointer items-center gap-3 px-2 py-2.5 text-left transition-colors",
          selected ? "bg-primary-tint" : "hover:bg-surface-raised"
        )}
      >
        <Dot on={selected} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold leading-6 text-text-primary">{title}</span>
          <span className="flex flex-wrap items-center gap-x-3 text-sm leading-5 text-text-secondary">
            {meta}
            {opts.number && <span className="tnum">Number {opts.number}</span>}
            {opts.badge}
          </span>
        </span>
        {opts.aside && <span className="shrink-0 text-sm text-text-secondary tnum">{opts.aside}</span>}
      </button>
    );

    if (tile === "solve") {
      if (battles.length === 0)
        return empty("Nothing solved yet. Solve a question and share it here.", {
          label: "Go to today's question",
          href: "/home",
        });
      return (
        <div className={ruled} role="radiogroup" aria-label="Pick a question you solved">
          {battles.slice(0, 5).map((b) => {
            const selected = pickedBattle === b.id;
            const time = b.duration_sec != null ? formatDuration(b.duration_sec) : null;
            return radioRow(
              b.id,
              selected,
              () => setPickedBattle(b.id),
              battleTitle(b.problem_slug),
              <span className="tnum">{time ?? "Solved"}</span>,
              {
                number: battleMeta.get(b.problem_slug)?.number ?? null,
                badge:
                  b.evidence === "leetcode" ? (
                    <span className="text-verified">Checked</span>
                  ) : undefined,
                aside: dayLabel(b.started_at),
              }
            );
          })}
        </div>
      );
    }

    if (tile === "teach") {
      if (teaching.length === 0) {
        return empty("No public approaches or lessons yet. Only public ones can be shared.");
      }
      return (
        <div className={ruled} role="radiogroup" aria-label="Pick something you wrote">
          {teaching.map((t) =>
            radioRow(
              `${t.kind}:${t.id}`,
              pickedTeach === t.id,
              () => setPickedTeach(t.id),
              t.label,
              t.sublabel
            )
          )}
        </div>
      );
    }

    if (tile === "challenge") {
      if (people.length === 0) return empty("Nobody to challenge. This needs a squad with at least one other member.");
      if (problems.length === 0) return empty("Solve a question first, then challenge someone with it.");
      return (
        <div className="space-y-2">
          <select value={pickedPerson} onChange={(e) => setPickedPerson(e.target.value)} className={fieldCls} aria-label="Pick someone in your squad">
            <option value="">Pick someone in your squad…</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>@{p.username}</option>
            ))}
          </select>
          <select value={pickedProblem} onChange={(e) => setPickedProblem(e.target.value)} className={fieldCls} aria-label="Pick a question">
            <option value="">Pick a question…</option>
            {problems.map((p) => (
              <option key={p.slug} value={p.slug}>{p.title}</option>
            ))}
          </select>
          <input
            value={myTimeSec}
            onChange={(e) => setMyTimeSec(e.target.value.replace(/[^0-9]/g, ""))}
            inputMode="numeric"
            placeholder="Your time in seconds (optional)"
            aria-label="Your time in seconds (optional)"
            className={cn(fieldCls, "tnum")}
          />
        </div>
      );
    }

    if (tile === "stuck") {
      if (problems.length === 0) return empty("You can ask about a question once you have logged a solve for it.");
      return (
        <div className="space-y-2">
          <select value={pickedProblem} onChange={(e) => setPickedProblem(e.target.value)} className={fieldCls} aria-label="Pick a question">
            <option value="">Pick a question…</option>
            {problems.map((p) => (
              <option key={p.slug} value={p.slug}>{p.title}</option>
            ))}
          </select>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className={fieldCls} aria-label="Help level">
            {STUCK_LEVELS.map((l) => (
              <option key={l} value={l}>{LEVEL_LABEL[l]}</option>
            ))}
          </select>
        </div>
      );
    }

    if (tile === "resource") {
      if (resources.length === 0) return empty("No vault items yet.");
      return (
        <div className={ruled} role="radiogroup" aria-label="Pick a resource">
          {resources.map((r) =>
            radioRow(`${r.id}`, pickedResource === r.id, () => setPickedResource(r.id), r.label, r.sublabel)
          )}
        </div>
      );
    }

    return null;
  }, [tile, tileLoading, battles, teaching, people, problems, resources, pickedBattle, pickedTeach, pickedPerson, pickedProblem, pickedResource, myTimeSec, level, battleMeta, battleTitle, router, onClose]);

  const canSubmit =
    (tile === "solve" && pickedBattle !== "") ||
    (tile === "teach" && pickedTeach !== "") ||
    (tile === "challenge" && pickedPerson !== "" && pickedProblem !== "") ||
    (tile === "stuck" && pickedProblem !== "") ||
    (tile === "resource" && pickedResource !== "");

  const doSubmit = () => {
    if (tile === "solve") return submitSolve();
    if (tile === "teach") return submitTeach();
    if (tile === "challenge") return submitChallenge();
    if (tile === "stuck") return submitStuck();
    if (tile === "resource") return submitResource();
  };

  const pickedBattleRow = battles.find((b) => b.id === pickedBattle);
  const audienceNote =
    audience === "squad" ? `Visible to ${squadName ?? "your squad"}` : "Visible to everyone";

  return (
    <ModalShell
      label="Write a post"
      onClose={onClose}
      variant="sheet"
      zIndexClass="z-300"
      maxWidthClass="max-w-[560px]"
      panelClassName="flex max-h-[92dvh] flex-col overflow-hidden p-0 md:max-h-[calc(100dvh-32px)]"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-hairline-strong px-4 pb-2.5 pt-6 md:px-6 md:py-3">
        <h2 className="type-title text-text-primary">Write a post</h2>
        <button
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-overlay hover:text-text-primary"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 md:px-6">
        <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-3" role="radiogroup" aria-label="Post type">
          {TILES.map((t) => {
            const active = tile === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  if (t.id === "discuss") {
                    onClose();
                    onDiscuss();
                    return;
                  }
                  setTile(t.id);
                  setError(null);
                }}
                className={cn(
                  "flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm font-semibold leading-5 transition-colors",
                  active ? "bg-primary-tint text-text-primary" : "text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                )}
              >
                <Dot on={active} />
                {t.label}
              </button>
            );
          })}
        </div>

        <section className="space-y-2">
          {tile !== "discuss" && <p className={sectionLabelCls}>{TILE_BLURB[tile]}</p>}
          {tile === "solve" && battles.length > 0 && (
            <p className="text-sm text-text-secondary tnum">
              Your {Math.min(battles.length, 5)} latest {Math.min(battles.length, 5) === 1 ? "solve" : "solves"}.
            </p>
          )}
          {picker}
        </section>

        {tile !== "discuss" && (
          <section className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="composer-caption" className={sectionLabelCls}>
                Add a line (optional)
              </label>
              <span className="text-[13px] text-text-secondary tnum">{caption.length}/280</span>
            </div>
            <textarea
              id="composer-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value.slice(0, 280))}
              rows={2}
              placeholder="Finally saw why the loop order matters."
              className={cn(fieldCls, "resize-y")}
            />
          </section>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className={sectionLabelCls}>Who sees it</span>
          <SegmentedControl
            label="Who sees this post"
            value={audience}
            onChange={setAudience}
            className="max-md:h-auto [&>button]:whitespace-nowrap"
            options={[
              { value: "squad", label: "Squad" },
              { value: "everyone", label: "Everyone" },
            ]}
          />
        </div>

        {tile === "solve" && pickedBattleRow && (
          <section className="border-t border-hairline pt-3">
            <p className="text-sm text-text-secondary">Your post will look like this</p>
            <div className="mt-2 flex gap-3">
              <Avatar name={profile?.username ?? "You"} src={profile?.avatar_url} size="md" />
              <div className="min-w-0">
                <p className="text-[15px] leading-6 text-text-secondary [overflow-wrap:anywhere]">
                  <span className="font-semibold text-text-primary">{profile?.username ?? "You"}</span> solved{" "}
                  <span className="font-medium text-text-primary">{battleTitle(pickedBattleRow.problem_slug)}</span>
                  {pickedBattleRow.duration_sec != null && (
                    <>
                      {" "}in <span className="text-text-primary tnum">{formatDuration(pickedBattleRow.duration_sec)}</span>
                    </>
                  )}
                </p>
                <p className="text-sm leading-5 text-text-secondary">
                  Just now
                  {pickedBattleRow.evidence === "leetcode" && <span className="text-verified">, checked with LeetCode</span>}
                </p>
                {caption.trim() && (
                  <p className="mt-2 font-display text-base leading-7 text-text-primary [overflow-wrap:anywhere]">{caption.trim()}</p>
                )}
              </div>
            </div>
          </section>
        )}

        {note && (
          <p role="status" className="text-sm leading-5 text-verified">
            {note}
          </p>
        )}
        {displayError && (
          <div role="alert" className="rounded-md bg-error-tint px-3 py-2 text-sm leading-5 text-error">
            {displayError}
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-hairline-strong p-4 pb-[calc(16px+env(safe-area-inset-bottom))] md:px-6 md:pb-4">
        <p className="min-w-0 truncate text-sm text-text-secondary max-md:w-full">{audienceNote}</p>
        <div className="flex items-center gap-3 max-md:w-full max-md:justify-end">
          <Button variant="ghost" onClick={onClose} className="h-11">
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => void doSubmit()}
            disabled={!canSubmit || busy}
            loading={busy}
            className="h-11 px-6 font-semibold max-md:flex-1"
          >
            {!busy && "Post"}
          </Button>
        </div>
      </div>
    </ModalShell>
  );
}

/** The mark beside a choice. */
function Dot({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cn("h-4 w-4 shrink-0 rounded-full", on ? "border-[5px] border-text-primary bg-surface" : "border border-text-tertiary")}
    />
  );
}
