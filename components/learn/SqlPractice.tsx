"use client";

import React from "react";
import Link from "next/link";
import { Chapters } from "@/components/learn/Chapters";
import { Crumbs } from "@/components/learn/Crumbs";
import { useAuth } from "@/components/providers/AuthProvider";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { StatusGlyph } from "@/components/ui/ProblemRow";
import type { SQL_PRACTICE } from "@/content/learn/sql/practice";
import { useCachedQuery } from "@/lib/cache/query";
import { getUserStatusesBySlugs, toStatusMap } from "@/lib/data/sheets";
import { cn } from "@/lib/utils";

/** The free database questions by course part. Signed in, each opens its own page here and shows what you've solved. */
export function SqlPractice({ groups }: { groups: typeof SQL_PRACTICE }) {
  const { user } = useAuth();
  const { data } = useCachedQuery(user ? ["sql-practice-statuses", user.id] : null, () => getUserStatusesBySlugs(user!.id));
  const status = toStatusMap(data ?? []);
  const all = groups.flatMap((g) => g.questions);
  const solved = all.filter((q) => status[q.slug] === "solved").length;

  return (
    <div className={cn("mx-auto flex max-w-[1040px] flex-col gap-6", !user && "px-4 pb-12 pt-6 md:px-6 md:pt-10")}>
      <header>
        <Crumbs
          trail={[
            ["Learn", "/learn"],
            ["SQL from zero", "/learn/sql"],
          ]}
        />
        <h1 className="type-display-md mt-1 text-text-primary">SQL practice questions</h1>
        <p className="mt-2 max-w-[62ch] text-base leading-[26px] text-text-secondary">
          All {all.length} free database questions on LeetCode, grouped by the lessons that prepare you for them.
        </p>
        {data && (
          <p className="mt-2 text-sm font-semibold leading-5 text-text-primary tnum">
            {solved} of {all.length} solved
          </p>
        )}
      </header>

      <div className="overflow-hidden rounded-lg border border-hairline-strong bg-surface shadow-lifted">
        <Chapters
          label="Groups of questions"
          start={Math.max(0, data ? groups.findIndex((g) => g.questions.some((q) => status[q.slug] !== "solved")) : 0)}
          chapters={groups.map((g) => ({
            title: g.title,
            done: data ? g.questions.filter((q) => status[q.slug] === "solved").length : null,
            total: g.questions.length,
            body: (
              <>
                <h2 className="type-title text-text-primary">{g.title}</h2>
                <p className="mt-1 text-[15px] leading-6 text-text-secondary">{g.note}</p>
                <ol className="mt-4 divide-y divide-hairline border-y border-hairline">
                  {g.questions.map((q) => {
                    const row = "group flex min-h-[48px] items-center gap-3 py-2";
                    const body = (
                      <>
                        {data && <StatusGlyph status={status[q.slug] === "solved" ? "self-reported" : status[q.slug] === "attempted" ? "attempted" : "none"} />}
                        <span className="min-w-0 flex-1 text-base font-medium leading-6 text-text-primary group-hover:text-pattern">{q.title}</span>
                        <DifficultyBadgeNew difficulty={q.difficulty} size="sm" />
                      </>
                    );
                    return (
                      <li key={q.slug}>
                        {user ? (
                          <Link href={`/practice/${q.slug}`} className={row}>
                            {body}
                          </Link>
                        ) : (
                          <a href={`https://leetcode.com/problems/${q.slug}/`} target="_blank" rel="noopener noreferrer" className={row}>
                            {body}
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </>
            ),
          }))}
        />
      </div>
    </div>
  );
}
