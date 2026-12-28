"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { StuckBoardSkeleton } from "@/components/skeletons/StuckSkeleton";
import { Button } from "@/components/ui/Button";
import { HoldButton } from "@/components/ui/HoldButton";
import { EmptyState, ErrorCard } from "@/components/ui/States";
import { Avatar } from "@/components/ui/Avatar";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import { SwitchTabs, ruled, sheetCls } from "@/components/ui/Paper";
import {
  getOpenStuckRequests,
  getMyStuckRequests,
  replyToStuckRequest,
  acceptStuckReply,
  setStuckRequestStatus,
  deleteStuckRequest,
} from "@/lib/data/stuck";
import { track } from "@/lib/analytics";
import { useAuth } from "@/components/providers/AuthProvider";
import { StuckAssistant } from "@/components/ai/StuckAssistant";
import {
  STUCK_LEVELS,
  LEVEL_LABEL,
  LEVEL_PROMISE,
  LEVEL_RANK,
  allowedReplyLevels,
} from "@/lib/stuckLadder";
import { relativeDays, daysBetween, titleFromSlug } from "@/lib/format";
import { getCatalogBySlugs } from "@/lib/data/problems";
import { dataErrorMessage } from "@/lib/data/errors";
import type { StuckRequest, StuckReply, StuckLevel, StuckVisibility, Problem } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const linkCls =
  "inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-[32px]";
const NO_STUCK_REQUESTS: StuckRequest[] = [];
const NO_CATALOG_ROWS: Problem[] = [];

/**
 * Stuck request surface (09): help at the level asked for, no more.
 *
 * Two lists: requests you can answer, and requests you made. The reply picker
 * is pre-capped to the level that was asked for, so the ladder is visible in
 * the UI and enforced again by the database — a client that lies is rejected.
 */
export function StuckBoard() {
  const { profile } = useAuth();
  const activeSquadId = profile?.active_squad_id ?? null;
  const router = useRouter();
  const tab: "open" | "mine" = useSearchParams().get("tab") === "mine" ? "mine" : "open";
  const setTab = (t: "open" | "mine") => router.replace(t === "mine" ? "/stuck?tab=mine" : "/stuck", { scroll: false });
  const [manualExpanded, setManualExpanded] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const invalidate = useInvalidate();

  const openRequestsQuery = useCachedQuery(
    ["open-stuck-requests"],
    getOpenStuckRequests,
    { freshForMs: 10_000 }
  );
  const myRequestsQuery = useCachedQuery(
    ["my-stuck-requests"],
    getMyStuckRequests,
    { freshForMs: 10_000 }
  );

  const open = openRequestsQuery.data ?? NO_STUCK_REQUESTS;
  const mine = myRequestsQuery.data ?? NO_STUCK_REQUESTS;

  const slugKey = useMemo(
    () =>
      Array.from(new Set([...open, ...mine].map((r) => r.problem_slug)))
        .slice(0, 60)
        .sort()
        .join(","),
    [open, mine]
  );
  const catalogQuery = useCachedQuery(
    slugKey ? ["catalog-by-slugs", slugKey] : null,
    () => getCatalogBySlugs(slugKey.split(",")),
    { freshForMs: 10 * 60_000 }
  );
  const catalogRows = catalogQuery.data ?? NO_CATALOG_ROWS;
  const titles = useMemo(
    () => new Map(catalogRows.map((c) => [c.title_slug, c])),
    [catalogRows]
  );

  const loading = openRequestsQuery.isLoading || myRequestsQuery.isLoading;
  const hasError =
    (openRequestsQuery.error && openRequestsQuery.data === undefined) ||
    (myRequestsQuery.error && myRequestsQuery.data === undefined);
  const loadError = hasError ? "Couldn't load the requests for help." : null;

  const handleRefresh = async () => {
    await Promise.all([
      openRequestsQuery.refresh(),
      myRequestsQuery.refresh(),
      invalidate("open-stuck-requests", "my-stuck-requests"),
    ]);
  };

  if (loading) return <StuckBoardSkeleton />;

  if (loadError) {
    return <ErrorCard message={loadError} onRetry={handleRefresh} />;
  }

  const rows = tab === "open" ? open : mine;
  // One expanded card at a time: the oldest open request leads, and with it
  // the view's single primary action.
  const expandedId = manualExpanded ?? rows[0]?.id ?? null;
  const expanded = rows.find((r) => r.id === expandedId) ?? null;
  const myOpen = mine.find((r) => r.status !== "resolved") ?? null;

  return (
    <div>
      <SwitchTabs
        label="Requests"
        tabs={[
          { value: "open", label: "Help someone", hint: `${open.length} waiting` },
          { value: "mine", label: "My requests", hint: `${mine.length} asked` },
        ]}
        value={tab}
        onChange={(t) => {
          setTab(t);
          setManualExpanded(null);
        }}
      />

      <div
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        className={`${sheetCls} lg:grid lg:grid-cols-[minmax(0,1fr)_300px]`}
      >
        <div className="min-w-0">
          {notice && (
            <p role="status" className="border-b border-hairline px-4 py-3 text-sm text-text-primary sm:px-8">
              {notice}
            </p>
          )}
          {rows.length === 0 ? (
            <div className="px-4 sm:px-8">
              <EmptyState
                heading={tab === "open" ? "Nobody in your squad is stuck right now" : "No open requests from you"}
                body={
                  tab === "open"
                    ? "When someone asks for help, it shows up here."
                    : "While solving a question, press “I'm stuck” to ask your squad."
                }
                action={
                  tab === "open" ? (
                    <Link href="/practice" className={linkCls}>
                      Practice instead
                    </Link>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {rows.map((r) => (
                <li key={r.id}>
                  <RequestCard
                    request={r}
                    meta={titles.get(r.problem_slug)}
                    mine={tab === "mine"}
                    expanded={expandedId === r.id}
                    onToggle={() => setManualExpanded(expandedId === r.id ? `collapsed-${r.id}` : r.id)}
                    squadId={activeSquadId}
                    onRefresh={handleRefresh}
                    onNotice={setNotice}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-8 border-t border-hairline-strong bg-surface-raised px-4 py-6 max-lg:rounded-b-lg sm:px-8 lg:rounded-r-lg lg:border-l lg:border-t-0 lg:px-6 lg:py-8">
          <LadderSteps requested={expanded?.level ?? null} />
          <OpenRequest
            request={myOpen}
            meta={myOpen ? titles.get(myOpen.problem_slug) : undefined}
            onOpen={() => {
              if (!myOpen) return;
              setTab("mine");
              setManualExpanded(myOpen.id);
            }}
          />
        </aside>
      </div>
    </div>
  );
}

/** The four steps of help, smallest first. The open request's step is highlighted. */
function LadderSteps({ requested }: { requested: StuckLevel | null }) {
  return (
    <section aria-labelledby="ladder-title">
      <h2 id="ladder-title" className="type-title text-text-primary">
        Steps of help
      </h2>
      <p className="mt-1 text-sm leading-5 text-text-secondary">
        Answer at the step they asked for or below, never above. The least help that gets them moving is the best help.
      </p>
      <ol className={`mt-3 ${ruled}`}>
        {STUCK_LEVELS.map((level, i) => {
          const isRequested = requested === level;
          const above = requested != null && LEVEL_RANK[level] > LEVEL_RANK[requested];
          return (
            <li key={level} aria-current={isRequested ? "step" : undefined} className={cn("flex gap-3 px-1 py-3", isRequested && "bg-primary-tint")}>
              <span className="w-4 shrink-0 text-[15px] font-semibold leading-6 text-text-primary tnum">{i + 1}</span>
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-6 text-text-primary">{LEVEL_LABEL[level]}</span>
                <span className="block text-sm leading-5 text-text-secondary">{LEVEL_PROMISE[level]}</span>
                {isRequested && <span className="block text-sm font-semibold text-text-primary">Asked for</span>}
                {above && <span className="block text-sm text-text-secondary">More than they asked for</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The viewer's own open ask and what came back on it. */
function OpenRequest({
  request,
  meta,
  onOpen,
}: {
  request: StuckRequest | null;
  meta: Problem | undefined;
  onOpen: () => void;
}) {
  const replies = request?.replies ?? [];
  const latest = replies[replies.length - 1] ?? null;
  const accepted = replies.find((r) => r.accepted) ?? null;
  const helper = accepted ?? latest;
  return (
    <section>
      <h2 className="type-title text-text-primary">Your open request</h2>
      {!request ? (
        <p className="mt-1 text-sm leading-5 text-text-secondary">
          Nothing open. While solving a question, press &ldquo;I&apos;m stuck&rdquo; to ask.
        </p>
      ) : (
        <>
          <p className="mt-1 text-[15px] font-semibold leading-6 text-text-primary [overflow-wrap:anywhere]">
            {meta?.title ?? titleFromSlug(request.problem_slug)}
          </p>
          <p className="text-sm leading-5 text-text-secondary">
            Asked for: {LEVEL_LABEL[request.level].toLowerCase()}.{" "}
            {helper ? (
              <>
                {accepted ? "Unblocked by" : "Reply from"}{" "}
                <PersonLink username={helper.author?.username}>@{helper.author?.username ?? "member"}</PersonLink>
              </>
            ) : (
              "No replies yet"
            )}
          </p>
          {helper && (
            <p className="mt-2 line-clamp-2 font-display text-base leading-7 text-text-primary">&ldquo;{helper.body_md}&rdquo;</p>
          )}
          <button type="button" onClick={onOpen} className={linkCls}>
            {helper ? "View replies" : "Open request"}
          </button>
        </>
      )}
    </section>
  );
}

function RequestCard({
  request,
  meta,
  mine,
  expanded,
  onToggle,
  squadId,
  onRefresh,
  onNotice,
}: {
  request: StuckRequest;
  meta: Problem | undefined;
  mine: boolean;
  expanded: boolean;
  onToggle: () => void;
  squadId: string | null;
  onRefresh: () => Promise<void>;
  onNotice: (s: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const [replyLevel, setReplyLevel] = useState<StuckLevel>(request.level);
  /** `at` is the reply whose button failed, or null for the buttons at the end of the card. */
  const [error, setError] = useState<{ at: string | null; text: string } | null>(null);
  const [acting, setActing] = useState(false);
  const [sending, setSending] = useState(false);
  const levels = allowedReplyLevels(request.level);
  const asker = `@${request.author?.username ?? "member"}`;
  const askerName = request.author?.username ?? "A squad mate";
  const title = meta?.title ?? titleFromSlug(request.problem_slug);
  const pattern = patternTagOf(meta?.topics);
  const when = relativeDays(daysBetween(request.created_at));

  const reply = async () => {
    setError(null);
    setSending(true);
    const res = await replyToStuckRequest({
      requestId: request.id,
      level: replyLevel,
      bodyMd: draft,
    });
    setSending(false);
    if (!res.ok) {
      setError({ at: null, text: res.error });
      return;
    }
    setDraft("");
    onNotice("Reply posted.");
    await onRefresh();
  };

  /** Change your own request, then say it worked or why it did not. */
  const act = async (run: () => Promise<void>, done: string, at: string | null = null) => {
    setError(null);
    setActing(true);
    try {
      await run();
      onNotice(done);
      await onRefresh();
    } catch (err) {
      setError({ at, text: dataErrorMessage(err, "That didn't work. Try again.") });
    } finally {
      setActing(false);
    }
  };

  const failedAt = (at: string | null) =>
    error?.at === at && (
      <p role="alert" className="mt-1 text-sm leading-5 text-error">
        {error.text}
      </p>
    );

  return (
    <article className="px-4 py-4 sm:px-8">
      <div className="flex items-start gap-3">
        <PersonLink username={request.author?.username} picture>
          <Avatar name={askerName} src={request.author?.avatar_url} size="md" />
        </PersonLink>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold leading-6 text-text-primary [overflow-wrap:anywhere]">{title}</h3>
          <p className="text-sm leading-5 text-text-secondary [overflow-wrap:anywhere]">
            <PersonLink username={request.author?.username}>{asker}</PersonLink>, <span className="tnum">{when}</span>. Wants:{" "}
            {LEVEL_LABEL[request.level].toLowerCase()}
            {request.status !== "open" && `. ${request.status === "resolved" ? "Solved" : request.status}`}
          </p>
        </div>
        <Button
          variant={expanded ? "ghost" : "secondary"}
          onClick={onToggle}
          aria-expanded={expanded}
          className="h-11 shrink-0 md:h-10"
        >
          {expanded ? "Close" : mine ? "Open" : "Help"}
        </Button>
      </div>

      {expanded && (
        <div className="mt-2 flex flex-col gap-4 sm:pl-11">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary">
            <Link href={`/practice/${request.problem_slug}`} className={linkCls}>
              Open the question
            </Link>
            {meta && <DifficultyBadgeNew difficulty={meta.difficulty} size="sm" />}
            {pattern && <PatternChip label={pattern} />}
            {meta?.question_id && <span className="tnum">Number {meta.question_id}</span>}
            <span>{visibilityChip(request.visibility)}</span>
          </p>

          {(request.replies ?? []).length > 0 && (
            <ul className="divide-y divide-hairline border-t border-hairline" aria-label="Replies">
              {(request.replies ?? []).map((r: StuckReply) => (
                <li key={r.id} className="py-3">
                  <p className="text-sm leading-5 text-text-secondary">
                    <PersonLink username={r.author?.username} className={cn(tallName, "font-semibold text-text-primary")}>
                      @{r.author?.username ?? "member"}
                    </PersonLink>
                    ,{" "}
                    {LEVEL_LABEL[r.level].toLowerCase()}
                    {r.accepted && <span className="font-semibold text-verified">, unblocked</span>}
                  </p>
                  <p className="mt-0.5 whitespace-pre-wrap font-display text-base leading-7 text-text-primary [overflow-wrap:anywhere]">
                    {r.body_md}
                  </p>
                  {mine && !r.accepted && (
                    <Button
                      variant="secondary"
                      disabled={acting}
                      onClick={() =>
                        act(async () => {
                          if (!(await acceptStuckReply(request.id, r.id))) throw new Error("Couldn't mark that reply. Try again.");
                          track("stuck_resolved", { via: "accepted" });
                        }, "Marked as the one that helped.", r.id)
                      }
                      className="mt-2 h-11 md:h-10"
                    >
                      This unblocked me
                    </Button>
                  )}
                  {failedAt(r.id)}
                </li>
              ))}
            </ul>
          )}

          {/* The AI assistant sits on the asker's own request only, and is capped
              at the level that request asked for. It cannot be offered on
              somebody else's request, where the ladder would be somebody else's
              contract to set. */}
          {mine && request.status !== "resolved" && (
            <StuckAssistant squadId={squadId} problemSlug={request.problem_slug} requestedLevel={request.level} />
          )}

          {mine && failedAt(null)}

          {mine ? (
            request.status !== "resolved" && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  disabled={acting}
                  onClick={() => act(() => setStuckRequestStatus(request.id, "resolved"), "Closed. Keep going.")}
                  className="h-11 md:h-10"
                >
                  I solved it
                </Button>
                <HoldButton
                  ask="Delete this request?"
                  done="Request deleted."
                  disabled={acting}
                  onHeld={async () => {
                    await deleteStuckRequest(request.id);
                    await onRefresh();
                  }}
                />
              </div>
            )
          ) : (
            <div className="flex flex-col gap-3 border-t border-hairline pt-3">
              <p className="text-sm leading-5 text-text-secondary">
                <span className="font-semibold text-text-primary">Reply to {asker}.</span> Highest step allowed:{" "}
                {LEVEL_LABEL[request.level].toLowerCase()}.
              </p>

              {/* Only levels at or below the ask are offered: the ladder in the UI,
                  enforced again by the database trigger. */}
              <div role="group" aria-label="Reply level" className="flex flex-wrap gap-1">
                {STUCK_LEVELS.map((l, i) => {
                  const allowed = levels.includes(l);
                  const selected = replyLevel === l;
                  return (
                    <button
                      key={l}
                      type="button"
                      disabled={!allowed}
                      title={allowed ? LEVEL_PROMISE[l] : `${asker} asked for ${LEVEL_LABEL[request.level].toLowerCase()}`}
                      onClick={() => setReplyLevel(l)}
                      aria-pressed={selected}
                      className={cn(
                        "min-h-[44px] rounded-md px-3 text-sm font-semibold transition-colors md:min-h-[36px]",
                        selected
                          ? "bg-primary-tint text-text-primary"
                          : allowed
                            ? "text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                            : "cursor-not-allowed text-text-disabled"
                      )}
                    >
                      {i + 1}. {LEVEL_LABEL[l]}
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor={`reply-${request.id}`} className="sr-only">
                  Your {LEVEL_LABEL[replyLevel].toLowerCase()}
                </label>
                <textarea
                  id={`reply-${request.id}`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={4}
                  maxLength={4000}
                  placeholder={replyPlaceholder(replyLevel)}
                  className="w-full resize-y rounded-md border border-hairline-strong bg-well p-3 text-[15px] leading-6 text-text-primary placeholder:text-text-tertiary focus:border-text-tertiary"
                />
                <div className="flex items-start justify-between gap-3 text-[13px] leading-5 text-text-secondary">
                  <span>{replyGuidance(replyLevel)}</span>
                  <span className="shrink-0 tnum">{draft.trim().length}/4000</span>
                </div>
              </div>

              {failedAt(null)}
              <Button
                variant="primary"
                onClick={reply}
                disabled={!draft.trim() || sending}
                loading={sending}
                className="h-11 self-stretch font-semibold sm:self-start sm:px-6"
              >
                Send hint
              </Button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

// LeetCode tags lead with data structures ("Array", "Hash Table"); the chip
// should name the technique when the problem has one.
const DATA_STRUCTURE_TAGS = new Set(["Array", "String", "Hash Table", "Math", "Sorting", "Matrix"]);
function patternTagOf(topics: string[] | undefined): string | undefined {
  if (!topics?.length) return undefined;
  return topics.find((t) => !DATA_STRUCTURE_TAGS.has(t)) ?? topics[0];
}

function visibilityChip(v: StuckVisibility): string {
  switch (v) {
    case "squad":
      return "Visible to squad";
    case "public":
      return "Public";
  }
}

function replyPlaceholder(level: StuckLevel): string {
  switch (level) {
    case "nudge":
      return "One observation that makes them think, not the answer…";
    case "pattern":
      return "Name the technique without walking through the steps…";
    case "direction":
      return "The shape of the solution, not the steps…";
    case "full":
      return "The complete walkthrough. They asked for it…";
  }
}

function replyGuidance(level: StuckLevel): string {
  switch (level) {
    case "nudge":
      return "A question beats a statement. No technique names.";
    case "pattern":
      return "Keep code out of pattern hints. Frame the mental model.";
    case "direction":
      return "Describe the approach in plain words. No code.";
    case "full":
      return "Full walkthrough. Suggest they re-solve it from scratch later.";
  }
}
