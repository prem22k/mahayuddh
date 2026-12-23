"use client";

import React, { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAllProblems, createCustomList } from "@/lib/data/sheets";
import { Button } from "@/components/ui/Button";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { ruled } from "@/components/ui/Paper";
import { ModalShell } from "@/components/ui/ModalShell";
import { ListProblem } from "@/types/database";
import { useAuth } from "@/components/providers/AuthProvider";

interface CreateListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onListCreated: (slug: string) => void;
}

export function CreateListModal({
  isOpen,
  onClose,
  onListCreated,
}: CreateListModalProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [allProblems, setAllProblems] = useState<ListProblem[]>([]);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [loadingProblems, setLoadingProblems] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadIndex() {
      if (isOpen && allProblems.length === 0) {
        setLoadingProblems(true);
        try {
          const problems = await getAllProblems();
          setAllProblems(problems);
        } catch (e) {
          console.error("Failed to load problem index:", e);
        } finally {
          setLoadingProblems(false);
        }
      }
    }
    loadIndex();
  }, [isOpen, allProblems.length]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => titleInputRef.current?.focus(), 50);
    } else {
      setTitle("");
      setDescription("");
      setSearchQuery("");
      setSelectedSlugs([]);
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // The index has one row per list, so the same question repeats.
  const uniqueProblems = Array.from(new Map(allProblems.map((p) => [p.title_slug, p])).values());

  const filteredProblems = uniqueProblems.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.title_slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleProblemSelection = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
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
        selectedSlugs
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
    <ModalShell label="New question list" onClose={onClose} maxWidthClass="max-w-[560px]" panelClassName="flex max-h-[90vh] flex-col">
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

      <form onSubmit={handleCreate} className="mt-3 flex min-h-0 flex-col gap-4 overflow-y-auto">
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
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
          <div className="flex min-h-[28px] items-center justify-between gap-3">
            <p className="text-sm font-semibold text-text-primary">
              Questions <span className="tnum font-normal text-text-secondary">{selectedSlugs.length} chosen</span>
            </p>
            {selectedSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedSlugs([])}
                className="min-h-[44px] text-sm font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-0"
              >
                Clear all
              </button>
            )}
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or topic"
            aria-label="Search questions"
            className={cn(field, "mt-1")}
          />
          <div className="mt-2 max-h-56 overflow-y-auto">
            {loadingProblems ? (
              <p role="status" className="py-4 text-sm text-text-secondary">
                Loading questions…
              </p>
            ) : filteredProblems.length === 0 ? (
              <p className="py-4 text-sm text-text-secondary">No questions match.</p>
            ) : (
              <ul className={ruled}>
                {filteredProblems.slice(0, 30).map((p) => (
                  <li key={p.id}>
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 py-2">
                      <input
                        type="checkbox"
                        checked={selectedSlugs.includes(p.title_slug)}
                        onChange={() => toggleProblemSelection(p.title_slug)}
                        className="h-4 w-4 shrink-0 accent-primary"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] text-text-primary">{p.title}</span>
                        <span className="block truncate text-[13px] text-text-secondary">{p.category}</span>
                      </span>
                      <DifficultyBadgeNew difficulty={p.difficulty} />
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
          <Button type="submit" loading={isSubmitting} disabled={!title.trim()}>
            Create list
          </Button>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
