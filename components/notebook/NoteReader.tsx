"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PatternChip } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PersonLink } from "@/components/ui/PersonLink";
import { HoldButton } from "@/components/ui/HoldButton";
import { Skeleton } from "@/components/ui/States";
import { NoteBody } from "@/components/notebook/RichText";
import { VisibilityTag, shortAgo } from "@/components/notebook/noteMeta";
import type { NotebookNoteSummary } from "@/types/database";

export type NoteProblem = { number: string | null; title: string };

const tap = "min-h-[44px] md:min-h-0";

/** The open note, written on the right-hand page. */
export function NoteReader({
  note,
  body,
  loading,
  problem,
  isOwner,
  onEdit,
  onDelete,
  onRetryBody,
  shareName,
  onShareNameChange,
  onShare,
  formError,
  sharedWith,
}: {
  note: NotebookNoteSummary;
  body: string | undefined;
  loading: boolean;
  problem: NoteProblem | null;
  isOwner: boolean;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onRetryBody: () => void;
  shareName: string;
  onShareNameChange: (v: string) => void;
  onShare: () => void;
  formError: string | null;
  /** The person this note was just shared with. */
  sharedWith: string | null;
}) {
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <article className="max-w-reading">
      <h2 className="break-words font-display text-[26px] font-semibold leading-8 text-text-primary">{note.title}</h2>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-secondary">
        <span>Edited {shortAgo(note.updated_at)}</span>
        <VisibilityTag visibility={note.visibility} />
        {(note.pattern_tags ?? []).map((t) => (
          <PatternChip key={t} label={t} />
        ))}
      </p>
      {note.problem_slug && (
        <Link
          href={`/practice/${note.problem_slug}`}
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:mt-1 md:min-h-0"
        >
          {problem?.number ? `No. ${problem.number}: ` : ""}
          {problem?.title ?? note.problem_slug}
        </Link>
      )}
      {note.fork_from && <p className="mt-1 text-sm text-text-secondary">Copied from <PersonLink username={note.fork_from}>@{note.fork_from}</PersonLink>. This copy is yours to edit.</p>}

      <div className="mt-5 border-t border-hairline pt-5 font-display">
        {loading && body === undefined ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : body === undefined ? (
          <div className="flex flex-wrap items-center gap-3 font-body">
            <p className="text-[15px] text-text-secondary">Couldn&rsquo;t open this note.</p>
            <Button variant="secondary" className={tap} onClick={onRetryBody}>
              Try again
            </Button>
          </div>
        ) : (
          <NoteBody md={body} />
        )}
      </div>

      <div className="mt-8 flex flex-wrap gap-2 border-t border-hairline pt-4">
        <Button variant="secondary" className={tap} disabled={body === undefined} onClick={onEdit}>
          Edit
        </Button>
        {isOwner && (
          <Button variant="ghost" className={tap} aria-expanded={shareOpen} aria-controls="note-share" onClick={() => setShareOpen((o) => !o)}>
            Share with one person
          </Button>
        )}
        <HoldButton ask="Delete this note?" done="Note deleted." onHeld={onDelete} className="-mr-3 ml-auto" />
      </div>
      {isOwner && shareOpen && (
        <form
          id="note-share"
          onSubmit={(e) => {
            e.preventDefault();
            onShare();
          }}
          className="mt-2 flex items-center gap-2"
        >
          <input
            aria-label="Share with"
            value={shareName}
            onChange={(e) => onShareNameChange(e.target.value)}
            placeholder="@username"
            className="h-11 min-w-0 flex-1 rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-tertiary md:h-10"
          />
          <Button type="submit" variant="secondary" className={tap}>
            Share
          </Button>
        </form>
      )}
      {formError && <p role="alert" className="mt-2 text-sm text-error">{formError}</p>}
      {sharedWith && <p role="status" className="mt-2 text-sm text-verified">Shared with <PersonLink username={sharedWith}>@{sharedWith}</PersonLink>.</p>}
    </article>
  );
}
