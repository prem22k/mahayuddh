"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { MyImpact } from "@/components/impact/MyImpact";
import { ModalShell } from "@/components/ui/ModalShell";
import { Button } from "@/components/ui/Button";
import { ruled, SheetHeading, sheetCls, sheetPad, SwitchTabs } from "@/components/ui/Paper";
import { PersonLink } from "@/components/ui/PersonLink";
import { FilterChips } from "@/components/ui/ProblemRow";
import { EmptyState, ErrorCard } from "@/components/ui/States";
import { NotebookSkeleton } from "@/components/skeletons/NotebookSkeleton";
import { NoteReader, type NoteProblem } from "@/components/notebook/NoteReader";
import { VisibilityTag, shortAgo, visibilityLabel } from "@/components/notebook/noteMeta";
import { getSharedResources } from "@/lib/data/vault";
import { getCatalogBySlugs } from "@/lib/data/problems";
import {
  getMyNotes,
  getSharedWithMe,
  getNoteById,
  createNote,
  updateNoteContent,
  deleteNote,
  shareNoteWith,
  copyVaultToNotebook,
} from "@/lib/data/notebook";
import { dataErrorMessage } from "@/lib/data/errors";
import { titleFromSlug } from "@/lib/format";
import { cn } from "@/lib/utils";
import { NotebookNoteSummary, SharedResource, NoteVisibility, Problem } from "@/types/database";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

type Tab = "mine" | "vault" | "shared" | "impact";

const NO_NOTES: NotebookNoteSummary[] = [];
const NO_SHARED: NotebookNoteSummary[] = [];
const NO_VAULT: SharedResource[] = [];
const NO_CATALOG_ROWS: Problem[] = [];

const TAB_VALUES: Tab[] = ["mine", "vault", "shared", "impact"];
const linkCls = "text-sm font-semibold text-pattern underline-offset-[3px] hover:underline";
const fieldCls =
  "w-full rounded-md border border-hairline-strong bg-well px-3 text-[15px] text-text-primary placeholder:text-text-tertiary";

export default function NotebookPage() {
  // useSearchParams (the tab and the open note) needs a Suspense boundary.
  return (
    <Suspense fallback={<NotebookSkeleton />}>
      <Notebook />
    </Suspense>
  );
}

function Notebook() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const invalidate = useInvalidate();
  const tab = TAB_VALUES.find((t) => t === search.get("tab")) ?? "mine";

  const myNotesQuery = useCachedQuery(["my-notes"], getMyNotes);
  const sharedWithMeQuery = useCachedQuery(["shared-with-me"], getSharedWithMe);
  const vaultQuery = useCachedQuery(["shared-resources"], () => getSharedResources());

  const notes = myNotesQuery.data ?? NO_NOTES;
  const shared = sharedWithMeQuery.data ?? NO_SHARED;
  const vault = vaultQuery.data ?? NO_VAULT;

  const loading = myNotesQuery.isLoading || sharedWithMeQuery.isLoading || vaultQuery.isLoading;
  const hasError =
    (myNotesQuery.error && myNotesQuery.data === undefined) ||
    (sharedWithMeQuery.error && sharedWithMeQuery.data === undefined) ||
    (vaultQuery.error && vaultQuery.data === undefined);
  const loadError = hasError ? "Couldn't load notebook. Retry." : null;

  const handleRetry = () => {
    void myNotesQuery.refresh();
    void sharedWithMeQuery.refresh();
    void vaultQuery.refresh();
  };

  // Editor only needs id/visibility/fork_from/owner_id — all present on the
  // list shape. Body is fetched on open (lib/data/notebook.ts FULL_COLUMNS).
  const [editing, setEditing] = useState<NotebookNoteSummary | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [visibility, setVisibility] = useState<NoteVisibility>("private");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [shareName, setShareName] = useState("");
  const [sharedWith, setSharedWith] = useState<{ note: string; name: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // List chrome state: search and pattern filter.
  const [query, setQuery] = useState("");
  const [patternFilter, setPatternFilter] = useState("All");
  const [vaultFilter, setVaultFilter] = useState("All");

  // The open note is in the address, so Back on a phone returns to the list.
  // Phones show the list or the open note, never both; a laptop always has one open.
  const askedNote = search.get("note");
  const reading = askedNote !== null;
  const selectedId = askedNote ?? notes[0]?.id ?? null;

  const noteDetailQuery = useCachedQuery(
    selectedId ? ["note-by-id", selectedId] : null,
    () => getNoteById(selectedId as string)
  );
  // Undefined while it loads and when it could not be loaded, never an empty note.
  const selectedBody = noteDetailQuery.data?.body_md;
  const selectedLoading = noteDetailQuery.isLoading;

  const slugKey = useMemo(
    () =>
      Array.from(
        new Set([...notes, ...shared].map((n) => n.problem_slug).filter((s): s is string => !!s))
      )
        .sort()
        .join(","),
    [notes, shared]
  );
  const catalogQuery = useCachedQuery(
    slugKey ? ["catalog-by-slugs", slugKey] : null,
    () => getCatalogBySlugs(slugKey.split(",")),
    { freshForMs: 10 * 60_000 }
  );
  const catalogRows = catalogQuery.data ?? NO_CATALOG_ROWS;
  const problems = useMemo(() => {
    const map: Record<string, NoteProblem> = {};
    for (const r of catalogRows) {
      const p = { number: r.question_id || null, title: r.title };
      map[r.title_slug] = p;
      map[r.title_slug.toLowerCase()] = p;
    }
    return map;
  }, [catalogRows]);

  const problemFor = (slug: string | null): NoteProblem | null =>
    slug ? (problems[slug.toLowerCase()] ?? { number: null, title: titleFromSlug(slug) }) : null;

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setBody("");
    setVisibility("private");
    setFormError(null);
  };

  const openEdit = (n: NotebookNoteSummary, text: string) => {
    setEditing(n);
    setTitle(n.title);
    setBody(text);
    setVisibility(n.visibility);
    setFormError(null);
    setShowEditor(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setFormError(title.trim() ? "Write something in the note first." : "Give the note a title first.");
      return;
    }
    if (visibility === "squad" && !profile?.active_squad_id) {
      setFormError("Join or activate a squad first to share with a squad.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        await updateNoteContent(
          editing.id,
          title,
          body,
          editing.visibility !== visibility ? { visibility, squadId: profile?.active_squad_id ?? null } : undefined
        );
      } else {
        await createNote({ title, bodyMd: body, visibility, squadId: profile?.active_squad_id ?? null });
      }
      setEditing(null);
      setTitle("");
      setBody("");
      setShowEditor(false);
      void myNotesQuery.refresh();
      void sharedWithMeQuery.refresh();
      void noteDetailQuery.refresh();
      await invalidate("my-notes", "shared-with-me", "note-by-id");
    } catch (err) {
      setFormError(dataErrorMessage(err, "Couldn't save note."));
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async (noteId: string) => {
    setFormError(null);
    setSharedWith(null);
    if (!shareName.trim()) {
      setFormError("Type the name of the person first.");
      return;
    }
    try {
      const name = await shareNoteWith(noteId, shareName);
      setShareName("");
      setSharedWith({ note: noteId, name });
      void sharedWithMeQuery.refresh();
      await invalidate("shared-with-me");
    } catch (err) {
      setFormError(dataErrorMessage(err, "Couldn't share."));
    }
  };

  const [showEditor, setShowEditor] = useState(false);
  const closeEditor = () => {
    setShowEditor(false);
    setFormError(null);
  };

  const patternOptions = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach((n) => (n.pattern_tags ?? []).forEach((t) => tags.add(t)));
    return ["All", ...Array.from(tags)];
  }, [notes]);

  const vaultOptions = useMemo(() => {
    const cats = new Set(vault.map((r) => r.category));
    return ["All", ...Array.from(cats)];
  }, [vault]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (patternFilter !== "All" && !(n.pattern_tags ?? []).includes(patternFilter)) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        (n.problem_slug ?? "").toLowerCase().includes(q) ||
        (n.pattern_tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, query, patternFilter]);

  const filteredVault = useMemo(
    () => (vaultFilter === "All" ? vault : vault.filter((r) => r.category === vaultFilter)),
    [vault, vaultFilter]
  );

  const selected = notes.find((n) => n.id === selectedId) ?? null;

  const showList = () => window.history.replaceState(null, "", window.location.pathname);
  const pushed = useRef(false);
  const selectNote = (id: string) => {
    setFormError(null);
    // Side by side with the list, a note is not a place to go back from.
    if (window.innerWidth >= 1024) {
      window.history.replaceState(null, "", `?note=${id}`);
      return;
    }
    pushed.current = true;
    window.history.pushState(null, "", `?note=${id}`);
    window.scrollTo({ top: 0 });
  };
  const closeNote = () => {
    if (pushed.current) router.back();
    else showList();
    pushed.current = false;
  };

  const changeTab = (next: Tab) => {
    window.history.replaceState(null, "", next === "mine" ? window.location.pathname : `?tab=${next}`);
  };

  const writeNew = () => {
    openNew();
    setShowEditor(true);
  };

  const deleteOpen = async (id: string) => {
    await deleteNote(id);
    void myNotesQuery.setData((all) => all?.filter((n) => n.id !== id));
    closeNote();
    void myNotesQuery.refresh();
    await invalidate("my-notes", "shared-with-me", "note-by-id");
  };

  const copyTemplate = async (id: string) => {
    try {
      await copyVaultToNotebook(id);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      void myNotesQuery.refresh();
      await invalidate("my-notes");
    } catch {
      // logged-out: templates still stay readable
    }
  };

  if (loading) return <NotebookSkeleton />;

  const tabs: { value: Tab; label: string; hint: string }[] = [
    { value: "mine", label: "My notes", hint: `${notes.length} ${notes.length === 1 ? "note" : "notes"}` },
    { value: "vault", label: "Templates", hint: `${vault.length} to copy` },
    { value: "shared", label: "Shared", hint: `${shared.length} with you` },
    { value: "impact", label: "Impact", hint: "Who used yours" },
  ];

  return (
    <div className="mx-auto max-w-[1040px]">
      <h1 className="sr-only">Notebook</h1>
      {loadError && (
        <div className="mb-4">
          <ErrorCard message={loadError} onRetry={handleRetry} />
        </div>
      )}

      <SwitchTabs<Tab> label="Notebook sections" tabs={tabs} value={tab} onChange={changeTab} />

      <div className={sheetCls} role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "mine" &&
          (notes.length === 0 ? (
            <div className={sheetPad}>
              <EmptyState
                heading="Your notebook is empty"
                body="Write down what a question taught you, or copy a template and make it yours."
                action={<Button onClick={writeNew}>Write the first note</Button>}
              />
            </div>
          ) : (
            <div className="lg:grid lg:min-h-[520px] lg:grid-cols-[320px_minmax(0,1fr)]">
              {/* Left page: the list. */}
              <div className={cn("min-w-0 px-4 py-5 lg:rounded-bl-lg lg:border-r lg:border-hairline-strong lg:bg-surface-raised", reading && "max-lg:hidden")}>
                <Button onClick={writeNew} className="min-h-[44px] w-full font-semibold md:min-h-0">
                  New note
                </Button>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your notes"
                  aria-label="Search your notes"
                  className={cn(fieldCls, "mt-3 h-11 md:h-10")}
                />
                {patternOptions.length > 1 && (
                  <div className="mt-3">
                    <FilterChips label="Filter notes by pattern" options={patternOptions} value={patternFilter} onChange={setPatternFilter} />
                  </div>
                )}
                {filteredNotes.length === 0 ? (
                  <EmptyState
                    heading="No notes match"
                    body="Try a different search or clear the filter."
                    action={
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setQuery("");
                          setPatternFilter("All");
                        }}
                      >
                        Clear filters
                      </Button>
                    }
                  />
                ) : (
                  <ul className={cn(ruled, "mt-3")}>
                    {filteredNotes.map((n) => {
                      const active = n.id === selectedId;
                      const problem = problemFor(n.problem_slug);
                      return (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => selectNote(n.id)}
                            aria-current={active}
                            className="block min-h-[44px] w-full py-3 text-left"
                          >
                            <span className={cn("break-words text-[15px] font-semibold leading-6 text-text-primary", active && "rounded-sm lg:bg-primary-tint lg:px-1")}>
                              {n.title}
                            </span>
                            {problem && <span className="block truncate text-sm text-text-secondary">{problem.title}</span>}
                            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] leading-5 text-text-secondary">
                              <span>{shortAgo(n.updated_at)}</span>
                              <VisibilityTag visibility={n.visibility} />
                              {n.fork_from && <span className="truncate">From @{n.fork_from}</span>}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Right page: the open note. */}
              <div className={cn("min-w-0", sheetPad, "lg:px-10", !reading && "max-lg:hidden")}>
                <button type="button" onClick={closeNote} className={cn(linkCls, "mb-3 inline-flex min-h-[44px] items-center gap-1.5 lg:hidden")}>
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                  All notes
                </button>
                {selected ? (
                  <NoteReader
                    key={selected.id}
                    note={selected}
                    body={selectedBody}
                    loading={selectedLoading}
                    problem={problemFor(selected.problem_slug)}
                    isOwner={user?.id === selected.owner_id}
                    onEdit={() => selectedBody !== undefined && openEdit(selected, selectedBody)}
                    onDelete={() => deleteOpen(selected.id)}
                    onRetryBody={() => void noteDetailQuery.refresh()}
                    shareName={shareName}
                    onShareNameChange={setShareName}
                    onShare={() => handleShare(selected.id)}
                    formError={showEditor ? null : formError}
                    sharedWith={sharedWith?.note === selected.id ? sharedWith.name : null}
                  />
                ) : (
                  <p className="text-[15px] leading-6 text-text-secondary">Choose a note to read it.</p>
                )}
              </div>
            </div>
          ))}

        {tab === "vault" && (
          <div className={sheetPad}>
            <SheetHeading title="Templates" note="Copy one to get a private note you can edit. It keeps the author's name." />
            {vaultOptions.length > 1 && (
              <div className="mt-4">
                <FilterChips label="Filter templates by category" options={vaultOptions} value={vaultFilter} onChange={setVaultFilter} />
              </div>
            )}
            {vault.length === 0 ? (
              <EmptyState heading="No templates yet" body="Templates and guides shared by the squad show up here." />
            ) : filteredVault.length === 0 ? (
              <EmptyState
                heading="Nothing in that category"
                body="Try a different category."
                action={
                  <Button variant="secondary" onClick={() => setVaultFilter("All")}>
                    Clear filter
                  </Button>
                }
              />
            ) : (
              <ul className={cn(ruled, "mt-4")}>
                {filteredVault.slice(0, 30).map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3.5">
                    <div className="min-w-0">
                      <p className="break-words text-[15px] font-semibold leading-6 text-text-primary">{r.title}</p>
                      <p className="text-sm text-text-secondary">
                        {r.category}, by <PersonLink username={r.author_profile?.username}>@{r.author_profile?.username || "squad"}</PersonLink>
                      </p>
                    </div>
                    <Button variant="secondary" className="min-h-[44px] md:min-h-0" onClick={() => void copyTemplate(r.id)}>
                      {copiedId === r.id ? "Copied" : "Copy to my notebook"}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "shared" && (
          <div className={sheetPad}>
            <SheetHeading title="Shared with me" note="Squad notes and notes sent to you. You can't edit these." />
            {shared.length === 0 ? (
              <EmptyState heading="Nothing shared with you yet" body="Squad notes and notes sent to you show up here, with the writer's name." />
            ) : (
              <ul className={cn(ruled, "mt-4")}>
                {shared.map((n) => {
                  const problem = problemFor(n.problem_slug);
                  return (
                    <li key={n.id} className="py-3.5">
                      <p className="break-words text-[15px] font-semibold leading-6 text-text-primary">{n.title}</p>
                      <p className="flex flex-wrap items-center gap-x-2 text-sm text-text-secondary">
                        <span>
                          From <PersonLink username={n.owner?.username}>@{n.owner?.username || "squad"}</PersonLink>
                        </span>
                        <span>{shortAgo(n.updated_at)}</span>
                        <VisibilityTag visibility={n.visibility} />
                        {(n.pattern_tags ?? []).slice(0, 1).map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </p>
                      {problem && n.problem_slug && (
                        <Link href={`/practice/${n.problem_slug}`} className={cn(linkCls, "inline-flex min-h-[44px] items-center md:min-h-0")}>
                          {problem.number ? `No. ${problem.number}: ` : ""}
                          {problem.title}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {tab === "impact" && (
          <div className={sheetPad}>
            <SheetHeading title="Your impact" note="Who copied what you wrote, and whether they went on to solve it." />
            <div className="mt-4">
              <MyImpact />
            </div>
          </div>
        )}
      </div>

      {showEditor && (
        <ModalShell
          label={editing ? "Edit note" : "New note"}
          onClose={closeEditor}
          dirty={editing ? title !== editing.title || body !== selectedBody || visibility !== editing.visibility : !!title.trim() || !!body.trim()}
          maxWidthClass="max-w-[560px]"
        >
          <form onSubmit={handleSave} className="space-y-4">
            <h3 className="type-title text-text-primary">{editing ? "Edit note" : "New note"}</h3>
            {editing?.fork_from && (
              <p className="text-sm text-text-secondary">Copied from @{editing.fork_from}. This copy is yours to edit.</p>
            )}
            <div>
              <label htmlFor="note-title" className="mb-1 block text-sm font-semibold text-text-primary">
                Title
              </label>
              <input
                id="note-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What did this teach you?"
                maxLength={120}
                required
                className={cn(fieldCls, "h-11 md:h-10")}
              />
            </div>
            <div>
              <label htmlFor="note-body" className="mb-1 block text-sm font-semibold text-text-primary">
                Note
              </label>
              <textarea
                id="note-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={8}
                placeholder="What did you learn? Markdown and code blocks work."
                className={cn(fieldCls, "resize-y py-3 leading-6")}
              />
            </div>
            <div className="space-y-1.5">
              <div role="group" aria-label="Who can see it" className="flex w-fit gap-1 rounded-md border border-hairline bg-well p-1">
                {(["private", "squad", "public"] as NoteVisibility[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={visibility === v}
                    onClick={() => setVisibility(v)}
                    className={cn(
                      "flex min-h-[44px] items-center rounded-sm px-3 text-sm font-medium md:min-h-[32px]",
                      visibility === v ? "bg-surface-overlay text-text-primary" : "text-text-secondary"
                    )}
                  >
                    {visibilityLabel(v)}
                  </button>
                ))}
              </div>
              <p className="text-sm text-text-secondary">Private by default. Sharing is intentional and reversible.</p>
            </div>
            {/* By the button that was pressed, so it is in sight on a phone too. */}
            {formError && (
              <p role="alert" className="text-sm leading-5 text-error">
                {formError}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" variant="primary" loading={saving}>
                {editing ? "Save changes" : "Save note"}
              </Button>
              <Button type="button" variant="ghost" onClick={closeEditor}>
                Cancel
              </Button>
            </div>
            {editing && user?.id === editing.owner_id && (
              <div className="flex items-center gap-2 border-t border-hairline pt-4">
                <label htmlFor="note-share-editor" className="sr-only">
                  Share with one person
                </label>
                <input
                  id="note-share-editor"
                  value={shareName}
                  onChange={(e) => setShareName(e.target.value)}
                  placeholder="Share with @username"
                  className={cn(fieldCls, "h-11 min-w-0 flex-1 md:h-10")}
                />
                <Button type="button" variant="secondary" onClick={() => handleShare(editing.id)}>
                  Share
                </Button>
              </div>
            )}
            {editing && sharedWith?.note === editing.id && (
              <p role="status" className="text-sm leading-5 text-verified">
                Shared with @{sharedWith.name}.
              </p>
            )}
          </form>
        </ModalShell>
      )}
    </div>
  );
}
