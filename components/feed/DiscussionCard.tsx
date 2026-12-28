"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { PatternChip } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import {
  createDiscussionReply,
  getDiscussionReplies,
  type Discussion,
  type DiscussionReply,
} from "@/lib/data/feed";
import { dataErrorMessage } from "@/lib/data/errors";
import { track } from "@/lib/analytics";
import { titleFromSlug } from "@/lib/format";
import { feedActionCls, feedRowCls, timeAgo } from "@/components/feed/FeedEventCard";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

const NO_REPLIES: DiscussionReply[] = [];

export function DiscussionCard({ d }: { d: Discussion }) {
  const invalidate = useInvalidate();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const repliesQuery = useCachedQuery(
    open ? ["discussion-replies", d.id] : null,
    () => getDiscussionReplies(d.id),
    { freshForMs: 10_000 }
  );
  const replies = repliesQuery.data ?? NO_REPLIES;

  const reply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.trim().length === 0) return;
    setBusy(true);
    setError(null);
    try {
      await createDiscussionReply(d.id, draft.trim());
      track("feed_action", { via: "reply" });
      setDraft("");
      await repliesQuery.refresh();
      void invalidate("discussions");
    } catch (err) {
      setError(dataErrorMessage(err, "Couldn't reply."));
    } finally {
      setBusy(false);
    }
  };

  const name = d.author?.username ?? "someone";
  const count = d.reply_count ?? 0;

  return (
    <article className={feedRowCls}>
      <PersonLink username={d.author?.username} picture>
        <Avatar name={name} src={d.author?.avatar_url} size="md" />
      </PersonLink>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-6 text-text-secondary [overflow-wrap:anywhere]">
          <PersonLink username={d.author?.username} className="font-semibold text-text-primary">
            {name}
          </PersonLink>{" "}
          asked about{" "}
          <Link
            href={`/practice/${d.problem_slug}`}
            onClick={() => track("feed_action", { via: "open_problem_from_discussion" })}
            className="font-medium text-text-primary underline-offset-[3px] hover:underline"
          >
            {titleFromSlug(d.problem_slug)}
          </Link>
        </p>
        <p className="flex flex-wrap items-center gap-x-4 text-sm leading-5 text-text-secondary">
          <span className="tnum">
            {timeAgo(d.created_at)}, {d.visibility === "global" ? "everyone can see this" : "squad only"}
          </span>
          {d.pattern_tags.map((t) => (
            <PatternChip key={t} label={t} />
          ))}
        </p>
        <p className="mt-2 max-w-[62ch] whitespace-pre-wrap font-display text-base leading-7 text-text-primary [overflow-wrap:anywhere]">
          {d.body_md}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-4">
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={feedActionCls}>
            {open ? "Hide replies" : "Reply"}
          </button>
          <span className="text-sm text-text-secondary tnum">
            {count} {count === 1 ? "reply" : "replies"}
          </span>
        </div>

        {open && (
          <div className="mt-2">
            {repliesQuery.isLoading && replies.length === 0 ? (
              <p className="text-sm text-text-secondary">Loading replies…</p>
            ) : repliesQuery.error && replies.length === 0 ? (
              <p role="alert" className="text-sm text-error">
                Couldn&apos;t load replies.{" "}
                <button type="button" onClick={() => void repliesQuery.refresh()} className={feedActionCls}>
                  Try again
                </button>
              </p>
            ) : (
              replies.length > 0 && (
                <ul className="divide-y divide-hairline border-t border-hairline">
                  {replies.map((r) => (
                    <li key={r.id} className="py-3">
                      <p className="text-sm leading-5 text-text-secondary">
                        <PersonLink username={r.author?.username} className={`${tallName} font-semibold text-text-primary`}>
                          {r.author?.username ?? "someone"}
                        </PersonLink>
                        , {timeAgo(r.created_at)}
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap text-[15px] leading-6 text-text-primary [overflow-wrap:anywhere]">{r.body_md}</p>
                    </li>
                  ))}
                </ul>
              )
            )}
            <form onSubmit={reply} className="flex items-center gap-2 pt-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Add what you tried…"
                aria-label="Reply"
                className="min-h-[44px] min-w-0 flex-1 rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-tertiary focus:border-text-tertiary"
              />
              <Button type="submit" variant="secondary" disabled={busy || draft.trim().length === 0} className="h-11">
                Send
              </Button>
            </form>
            {error && <p role="alert" className="mt-1 text-sm text-error">{error}</p>}
          </div>
        )}
      </div>
    </article>
  );
}
