"use client";

import React, { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { createCustomList } from "@/lib/data/sheets";
import { getQuestionPage } from "@/lib/data/questions";
import { dataErrorMessage } from "@/lib/data/errors";
import { SITES, type QuestionRow } from "@/lib/questions";
import { Button } from "@/components/ui/Button";
import { ruled } from "@/components/ui/Paper";
import { ModalShell } from "@/components/ui/ModalShell";
import { useAuth } from "@/components/providers/AuthProvider";

interface CreateListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onListCreated: (slug: string) => void;
}

/** Mounted only while open, so closing it forgets what was typed. */
export function CreateListModal({ isOpen, ...props }: CreateListModalProps) {
  return isOpen ? <NewList {...props} /> : null;
}

const siteAndLevel = (q: QuestionRow) => (q.level ? `${SITES[q.site]}, ${q.level}` : SITES[q.site]);

function QuestionName({ q }: { q: QuestionRow }) {
  return (
    <span className="min-w-0 flex-1 break-words">
      <span className="block text-[15px] leading-5 text-text-primary">{q.title}</span>
      <span className="block text-[13px] leading-5 text-text-secondary">{siteAndLevel(q)}</span>
    </span>
  );
}

function NewList({ onClose, onListCreated }: Omit<CreateListModalProps, "isOpen">) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [chosen, setChosen] = useState<QuestionRow[]>([]);
  const [found, setFound] = useState<{ q: string; rows: QuestionRow[]; partial: boolean } | null>(null);
  const [failed, setFailed] = useState<{ q: string; message: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [said, setSaid] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const chosenRef = useRef<HTMLParagraphElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const q = searchQuery.trim();
  const searchFailed = failed?.q === q;
  const searching = !!q && !searchFailed && found?.q !== q;

  useEffect(() => {
    const timer = setTimeout(() => titleInputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!q) return;
    // An answer to an older search must not replace a newer one.
    let stale = false;
    const timer = setTimeout(() => {
      getQuestionPage(new URLSearchParams({ q }).toString()).then(
        ({ rows, partial }) => {
          if (stale) return;
          setFound({ q, rows, partial });
          setFailed(null);
        },
        (e) => {
          if (!stale) setFailed({ q, message: dataErrorMessage(e, "Couldn't load the questions. Try again.") });
        }
      );
    }, 250);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [q, attempt]);

  const add = (row: QuestionRow) => {
    if (chosen.some((c) => c.key === row.key)) return;
    setChosen([...chosen, row]);
    setSaid(`Added ${row.title}. ${chosen.length + 1} in your list.`);
  };

  // The pressed button goes away, so focus moves to the list it was part of.
  const remove = (keys: QuestionRow[], message: string) => {
    setChosen(keys);
    setSaid(message);
    chosenRef.current?.focus();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Give your list a name.");
      return;
    }
    if (!user) {
      setError("Sign in to create a list.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await createCustomList(
        user.id,
        title,
        description,
        chosen
      );

      if (res.success && res.slug) {
        onListCreated(res.slug);
        onClose();
      } else {
        setError(res.error || "Couldn't create the list.");
      }
    } catch {
      setError("Couldn't create the list. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const field =
    "h-11 w-full rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-tertiary md:h-10";

  return (
    <ModalShell
      label="New question list"
      onClose={onClose}
      dirty={!!title.trim() || !!description.trim() || chosen.length > 0}
      maxWidthClass="max-w-[560px]"
      panelClassName="flex max-h-[90vh] flex-col"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="type-title text-text-primary">New question list</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-secondary hover:text-text-primary md:h-9 md:w-9"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <p className="text-sm leading-5 text-text-secondary">Anyone with the link can open it.</p>

      <form onSubmit={handleCreate} className="mt-3 flex min-h-0 flex-col">
        <div className="-mx-1 flex min-h-0 flex-col gap-4 overflow-y-auto px-1 pb-4">
          <label className="block text-sm font-semibold text-text-primary">
            Name
            <input
              ref={titleInputRef}
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Graphs to revise"
              className={cn(field, "mt-1 font-normal")}
            />
          </label>
          <label className="block text-sm font-semibold text-text-primary">
            Description (optional)
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this list for?"
              className={cn(field, "mt-1 font-normal")}
            />
          </label>

          <div>
            <label className="block text-sm font-semibold text-text-primary">
              Find questions
              <input
                ref={searchRef}
                type="search"
                value={searchQuery}
                maxLength={100}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  // Enter would make the list before it's ready.
                  if (e.key === "Enter") e.preventDefault();
                  // The first Escape clears the search; only the next one reaches the dialog and drops the list.
                  if (e.key === "Escape" && searchQuery) {
                    e.stopPropagation();
                    setSearchQuery("");
                  }
                }}
                className={cn(field, "mt-1 font-normal")}
              />
            </label>
            {/* Always there, so screen readers hear the text change. */}
            <p role="status" className={q && !searchFailed && (searching || !found?.rows.length) ? "mt-2 py-2 text-sm text-text-secondary" : "sr-only"}>
              {!q || searchFailed ? "" : searching ? "Looking for questions…" : found?.rows.length ? `${found.rows.length} shown.` : "No questions match."}
            </p>
            <div className="mt-2 max-h-56 overflow-y-auto" aria-busy={searching}>
              {!q ? (
                <p className="py-2 text-sm text-text-secondary">Type a name, a number or a code, like Two Sum, 4A or ABC086 A.</p>
              ) : searchFailed ? (
                <div role="alert" className="flex flex-wrap items-center gap-3 py-2">
                  <p className="text-sm text-error">{failed.message}</p>
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-11"
                    onClick={() => {
                      // This button goes away, and focus would fall behind the dialog.
                      searchRef.current?.focus();
                      setFailed(null);
                      setAttempt((n) => n + 1);
                    }}
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                <>
                  {found?.partial && <p className="py-2 text-sm text-text-secondary">LeetCode questions didn&apos;t load. Try again in a minute.</p>}
                  {!!found?.rows.length && (
                    <ul className={ruled}>
                      {found.rows.map((row) => {
                        const added = chosen.some((c) => c.key === row.key);
                        return (
                          <li key={row.key} className="flex min-h-[44px] items-center gap-3 py-2">
                            <QuestionName q={row} />
                            <Button
                              type="button"
                              variant="secondary"
                              className="h-11 shrink-0"
                              aria-label={added ? `${row.title}, added` : `Add ${row.title}`}
                              // Not `disabled`, which would drop keyboard focus.
                              aria-disabled={added}
                              onClick={() => add(row)}
                            >
                              {added ? "Added" : "Add"}
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>

          <div>
            <div className="flex min-h-[44px] items-center justify-between gap-3">
              <p ref={chosenRef} tabIndex={-1} className="text-sm font-semibold text-text-primary">
                In your list <span className="tnum font-normal text-text-secondary">{chosen.length} chosen</span>
              </p>
              {chosen.length > 0 && (
                <button
                  type="button"
                  onClick={() => remove([], "Removed every question.")}
                  className="min-h-[44px] text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
            {chosen.length > 0 && (
              <ol className={ruled}>
                {chosen.map((row) => (
                  <li key={row.key} className="flex min-h-[44px] items-center gap-3 py-2">
                    <QuestionName q={row} />
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-11 shrink-0"
                      aria-label={`Remove ${row.title}`}
                      onClick={() => remove(chosen.filter((c) => c.key !== row.key), `Removed ${row.title}. ${chosen.length - 1} in your list.`)}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ol>
            )}
            <p aria-live="polite" className="sr-only">
              {said}
            </p>
          </div>

        </div>

        {/* Outside the part that scrolls, so the button and its error are always in sight. */}
        {error && (
          <p role="alert" className="pb-3 text-sm text-error">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
          <Button type="submit" className="h-11 md:h-10" loading={isSubmitting} disabled={!title.trim()}>
            Create list
          </Button>
          <Button type="button" variant="ghost" className="h-11 md:h-10" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
