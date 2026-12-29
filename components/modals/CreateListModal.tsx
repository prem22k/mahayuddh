"use client";

import React, { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { createCustomList, updateCustomList } from "@/lib/data/sheets";
import { findQuestionsByKeys, getQuestionPage } from "@/lib/data/questions";
import { dataErrorMessage } from "@/lib/data/errors";
import { readQuestionLinks, siteOfKey } from "@/lib/platforms";
import { siteName, type ListQuestion, type QuestionRow } from "@/lib/questions";
import type { CustomList, ListProblem } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { ruled } from "@/components/ui/Paper";
import { ModalShell } from "@/components/ui/ModalShell";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useAuth } from "@/components/providers/AuthProvider";

interface CreateListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (slug: string) => void;
  /** Your list to change. Without it, a new one is made. `shown` are its questions as rows. */
  edit?: { list: CustomList; problems: ListProblem[]; shown: ListQuestion[] };
}

/** Mounted only while open, so closing it forgets what was typed. */
export function CreateListModal({ isOpen, ...props }: CreateListModalProps) {
  return isOpen ? <ListForm {...props} /> : null;
}

const siteAndLevel = (q: ListQuestion) => (q.level ? `${siteName(q)}, ${q.level}` : siteName(q));
const addedLine = (n: number) => (n ? `Added ${n === 1 ? "1 question" : `${n} questions`}.` : "No questions added.");

function QuestionName({ q }: { q: ListQuestion }) {
  return (
    <span className="min-w-0 flex-1 break-words">
      <span className="block text-[15px] leading-5 text-text-primary">{q.title}</span>
      <span className="block text-[13px] leading-5 text-text-secondary">{siteAndLevel(q)}</span>
    </span>
  );
}

function Links({ intro, links }: { intro: string; links: string[] }) {
  return (
    <>
      <p className="mt-2 text-text-secondary">{intro}</p>
      <ul className={cn("mt-1 text-text-secondary", links.length > 5 && "max-h-32 overflow-y-auto")}>
        {links.map((l) => (
          <li key={l} className="break-all">
            {l}
          </li>
        ))}
      </ul>
    </>
  );
}

function ListForm({ onClose, onSaved, edit }: Omit<CreateListModalProps, "isOpen">) {
  const { user } = useAuth();
  const [title, setTitle] = useState(edit?.list.title ?? "");
  const [description, setDescription] = useState(edit?.list.description ?? "");
  const [searchQuery, setSearchQuery] = useState("");
  const [chosen, setChosen] = useState<ListQuestion[]>(edit?.shown ?? []);
  const [found, setFound] = useState<{ q: string; rows: QuestionRow[]; partial: boolean } | null>(null);
  const [failed, setFailed] = useState<{ q: string; message: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [said, setSaid] = useState("");
  const [way, setWay] = useState<"search" | "paste">("search");
  const [pasted, setPasted] = useState("");
  const [reading, setReading] = useState(false);
  /** What the last paste came to: a line to read, links that may not be questions, and LeetCode links with none behind them. */
  const [read, setRead] = useState<{ line: string; unsure?: ListQuestion[]; missed?: string[]; failed?: boolean } | null>(null);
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

  const append = (rows: ListQuestion[]) => setChosen((now) => [...now, ...rows.filter((r) => !now.some((c) => c.key === r.key))]);

  const add = (row: QuestionRow) => {
    if (chosen.some((c) => c.key === row.key)) return;
    append([row]);
    setSaid(`Added ${row.title}. ${chosen.length + 1} in your list.`);
  };

  // The pressed button goes away, so focus moves to the list it was part of.
  const remove = (keys: ListQuestion[], message: string) => {
    setChosen(keys);
    setSaid(message);
    chosenRef.current?.focus();
  };

  /** Turns the pasted links into questions. Returns the whole list when every link was used, else null. */
  const addPasted = async (): Promise<ListQuestion[] | null> => {
    const links = readQuestionLinks(pasted);
    if (!links.length) {
      setRead({ line: "There are no question links in that. Copy the message with the links and paste it here.", failed: true });
      return null;
    }
    const fresh = links.filter((l) => !chosen.some((c) => c.key === l.key));
    const keys = fresh.flatMap((l) => (l.key && siteOfKey(l.key) !== "link" ? l.key : []));
    setReading(true);
    try {
      const { rows, partial } = await findQuestionsByKeys(keys);
      // With LeetCode unread, its questions would be called unknown.
      if (partial && keys.some((k) => siteOfKey(k) === "leetcode")) throw new Error("LeetCode questions didn't load. Try again in a minute.");
      const known = new Map(rows.map((r) => [r.key, r]));
      const added: ListQuestion[] = [];
      const unsure: ListQuestion[] = [];
      const missed: string[] = [];
      for (const { link, key, other, sure } of fresh) {
        const row = key ? known.get(key) : undefined;
        if (row) added.push(row);
        else if (key && other) (sure ? added : unsure).push({ key, site: other.platform, title: other.title, url: other.url, level: null, topics: [] });
        else missed.push(link);
      }
      const already = links.length - fresh.length;
      append(added);
      setPasted("");
      setRead({ line: `${addedLine(added.length)}${already ? ` ${already} already in your list.` : ""}`, unsure, missed });
      return unsure.length || missed.length ? null : [...chosen, ...added];
    } catch (e) {
      setRead({ line: dataErrorMessage(e, "Couldn't look up those links. Try again."), failed: true });
      return null;
    } finally {
      setReading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reading) return;
    if (!title.trim()) {
      setError("Give your list a name.");
      return;
    }
    if (!user) {
      setError("Sign in to save a list.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Links still in the box belong in the list. If some can't be used, they're shown first.
      const questions = pasted.trim() ? await addPasted() : chosen;
      if (!questions) {
        setWay("paste");
        return;
      }
      if (edit) {
        await updateCustomList({ id: edit.list.id, problems: edit.problems, shown: edit.shown }, title, description, questions);
        onSaved(edit.list.slug);
        onClose();
        return;
      }
      const res = await createCustomList(user.id, title, description, questions);

      if (res.success && res.slug) {
        onSaved(res.slug);
        onClose();
      } else {
        setError(res.error || "Couldn't create the list.");
      }
    } catch (err) {
      setError(edit ? dataErrorMessage(err, "Couldn't save your changes. Try again.") : "Couldn't create the list. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const heading = edit ? "Edit list" : "New question list";
  const field =
    "h-11 w-full rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-tertiary md:h-10";

  return (
    <ModalShell
      label={heading}
      onClose={onClose}
      dirty={title.trim() !== (edit?.list.title ?? "") || description.trim() !== (edit?.list.description ?? "") || !!pasted.trim() || chosen.map((c) => c.key).join() !== (edit?.shown ?? []).map((c) => c.key).join()}
      maxWidthClass="max-w-[560px]"
      panelClassName="flex max-h-[90vh] flex-col"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="type-title text-text-primary">{heading}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-secondary hover:text-text-primary md:h-9 md:w-9"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <p className="text-sm leading-5 text-text-secondary">
        {edit ? "Everyone who has this list sees your changes. New questions go at the end." : "Anyone with the link can open it. Once it's made, you can share it with your squads."}
      </p>

      <form onSubmit={handleSave} className="mt-3 flex min-h-0 flex-col">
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

          <SegmentedControl
            label="Add questions by"
            value={way}
            onChange={setWay}
            className="max-md:h-auto"
            options={[
              { value: "search", label: "Search" },
              { value: "paste", label: "Paste links" },
            ]}
          />

          {way === "paste" && (
            <div>
              <label className="block text-sm font-semibold text-text-primary">
                Question links
                <textarea
                  rows={5}
                  value={pasted}
                  maxLength={500_000}
                  onChange={(e) => setPasted(e.target.value)}
                  placeholder="https://leetcode.com/problems/two-sum/"
                  aria-describedby="paste-help"
                  className={cn(field, "mt-1 h-auto py-2 font-normal leading-6 md:h-auto")}
                />
              </label>
              <p id="paste-help" className="mt-1 text-sm leading-5 text-text-secondary">
                Paste the whole message your college or a friend sent. We pick out the question links: LeetCode, GeeksforGeeks, CodeChef, HackerRank and other sites.
              </p>
              <Button type="button" variant="secondary" className="mt-2 h-11 md:h-10" loading={reading} disabled={!pasted.trim()} onClick={() => void addPasted()}>
                Add these
              </Button>
              <div role="status">
                {read && (
                  <div className="mt-2 text-sm leading-5">
                    <p className={read.failed ? "text-error" : "text-text-primary"}>{read.line}</p>
                    {!!read.unsure?.length && (
                      <>
                        <Links
                          intro={read.unsure.length === 1 ? "This may not be a question, so we left it out:" : `These ${read.unsure.length} may not be questions, so we left them out:`}
                          links={read.unsure.map((u) => u.url)}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          className="mt-2 h-11 md:h-10"
                          onClick={() => {
                            // This button goes away, so focus moves to the list it added to.
                            chosenRef.current?.focus();
                            append(read.unsure!);
                            setRead({ ...read, line: addedLine(read.unsure!.length), unsure: [] });
                          }}
                        >
                          Add {read.unsure.length === 1 ? "it" : "them"} anyway
                        </Button>
                      </>
                    )}
                    {!!read.missed?.length && (
                      <Links
                        intro={read.missed.length === 1 ? "LeetCode has no free question at this link, so we left it out:" : `LeetCode has no free question at these ${read.missed.length} links, so we left them out:`}
                        links={read.missed}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          <div hidden={way !== "search"}>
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
            {edit ? "Save changes" : "Create list"}
          </Button>
          <Button type="button" variant="ghost" className="h-11 md:h-10" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
