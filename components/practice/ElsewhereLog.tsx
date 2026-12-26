"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { authInputCls, authLabelCls } from "@/components/auth/AuthChrome";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ErrorCard } from "@/components/ui/States";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";
import { dataErrorMessage } from "@/lib/data/errors";
import { addExternalSolve, getMyExternalSolves, removeExternalSolve } from "@/lib/data/externalSolves";
import { PLATFORMS, platformName, readQuestionLink, type PlatformId } from "@/lib/platforms";
import { cn } from "@/lib/utils";

const FEW = 5;
// shortcut: only the newest 200 are listed, page them if anyone passes that.
const LISTED = 200;

/** Questions solved on other sites, added by hand. They count for your own streak and nothing else. */
export function ElsewhereLog() {
  const invalidate = useInvalidate();
  const [shown, setShown] = useState(FEW);
  const { data, error: loadError, refresh } = useCachedQuery(["external-solves"], () => getMyExternalSolves(LISTED));
  const [link, setLink] = useState("");
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<PlatformId | "">("");
  const [difficulty, setDifficulty] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ bad: boolean; text: string } | null>(null);

  const paste = (value: string) => {
    setLink(value);
    setMessage(null);
    const found = readQuestionLink(value);
    if (!found) return;
    if (found.platform === "leetcode") {
      setMessage({ bad: true, text: "LeetCode questions come in on their own once you connect LeetCode in your profile." });
      return;
    }
    setPlatform(found.platform);
    if (found.title) setTitle(found.title);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const found = link.trim() ? readQuestionLink(link) : null;
    if (link.trim() && !found) return setMessage({ bad: true, text: "That link doesn't look right. It should start with https://, or leave it empty." });
    if (found?.platform === "leetcode") return paste(link);
    if (!platform || !title.trim()) return setMessage({ bad: true, text: "Add the question's name and pick the site." });
    setBusy(true);
    setMessage(null);
    try {
      await addExternalSolve({ platform, title: title.trim(), url: found?.url ?? null, difficulty: difficulty || null });
      setLink("");
      setTitle("");
      setDifficulty("");
      setMessage({ bad: false, text: "Added. Today counts for your streak." });
      await invalidate("external-solves", "my-streak");
    } catch (err) {
      setMessage({ bad: true, text: dataErrorMessage(err, "Couldn't save that. Try again.") });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setMessage(null);
    try {
      await removeExternalSolve(id);
      await invalidate("external-solves", "my-streak");
    } catch (err) {
      setMessage({ bad: true, text: dataErrorMessage(err, "Couldn't remove that. Try again.") });
    }
  };

  return (
    <section id="other-sites" aria-labelledby="other-sites-heading" className="scroll-mt-20 space-y-4">
      <div>
        <h2 id="other-sites-heading" className="type-title text-text-primary">
          Solved on another site
        </h2>
        <p className="mt-1 max-w-[62ch] text-[15px] leading-6 text-text-secondary">
          Practising on GeeksforGeeks, CodeChef or HackerRank too? Add it here. It counts for your streak. It doesn&apos;t count on leaderboards, because we
          can&apos;t check it, and only you can see it. Codeforces and AtCoder can fill themselves in:{" "}
          <Link href="/profile#sites" className="font-semibold text-pattern underline-offset-[3px] hover:underline">
            connect them once
          </Link>
          .
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <div>
            <label htmlFor="ext-link" className={authLabelCls}>
              Link to the question (optional)
            </label>
            <input
              id="ext-link"
              type="url"
              inputMode="url"
              maxLength={500}
              value={link}
              onChange={(e) => paste(e.target.value)}
              placeholder="Paste it and we'll fill in the rest"
              className={authInputCls}
            />
          </div>
          <div>
            <label htmlFor="ext-title" className={authLabelCls}>
              Question
            </label>
            <input id="ext-title" type="text" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className={authInputCls} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ext-site" className={authLabelCls}>
                Site
              </label>
              <select id="ext-site" value={platform} onChange={(e) => setPlatform(e.target.value as PlatformId)} className={authInputCls}>
                <option value="" disabled>
                  Pick a site
                </option>
                {PLATFORMS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ext-diff" className={authLabelCls}>
                How hard was it? (optional)
              </label>
              <select id="ext-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={authInputCls}>
                <option value="">Not sure</option>
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" loading={busy} disabled={busy} className="h-11 md:h-10">
              Add question
            </Button>
            <p role="status" className={cn("text-sm leading-5", message?.bad ? "text-error" : "text-verified")}>
              {message?.text}
            </p>
          </div>
        </form>

        <div className="min-w-0 lg:border-l lg:border-hairline lg:pl-10">
          {loadError ? (
            <ErrorCard message={dataErrorMessage(loadError, "Couldn't load your questions.")} onRetry={() => void refresh()} />
          ) : !data ? null : data.total === 0 ? (
            <p className="text-sm leading-[22px] text-text-secondary">Nothing here yet. Your questions from other sites will be listed here, newest first.</p>
          ) : (
            <>
              <p className="text-sm font-semibold leading-5 text-text-primary tnum">
                {data.total} {data.total === 1 ? "question" : "questions"} from other sites
              </p>
              <ul className="mt-2 divide-y divide-hairline border-y border-hairline">
                {data.rows.slice(0, shown).map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-2">
                    <span className="min-w-0 flex-1">
                      {s.url ? (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="block truncate text-[15px] font-medium leading-6 text-text-primary hover:text-pattern hover:underline"
                        >
                          {s.title}
                        </a>
                      ) : (
                        <span className="block truncate text-[15px] font-medium leading-6 text-text-primary">{s.title}</span>
                      )}
                      <span className="block text-[13px] leading-5 text-text-secondary">
                        {platformName(s.platform)},{" "}
                        {new Date(s.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })}
                      </span>
                    </span>
                    {s.difficulty && <DifficultyBadgeNew difficulty={s.difficulty} size="sm" />}
                    <button
                      type="button"
                      onClick={() => void remove(s.id)}
                      aria-label={`Remove ${s.title}`}
                      className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-surface-raised hover:text-text-primary md:h-9 md:w-9"
                    >
                      <X className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              {data.rows.length > shown && (
                <Button variant="ghost" className="mt-2 h-11 md:h-10" onClick={() => setShown(shown + 50)}>
                  Show more
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
