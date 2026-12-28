import React from "react";
import Link from "next/link";
import { StatusGlyph } from "@/components/ui/ProblemRow";
import type { ProblemStatus } from "@/components/ui/ProblemRow";
import { PersonLink, tallName } from "@/components/ui/PersonLink";
import { cn } from "@/lib/utils";
import type { ListProblem, TriState } from "@/types/database";

export interface SquadPerson {
  id: string;
  name: string;
  you: boolean;
}

/** Who solved what: names across the top, questions down the side, grouped by topic. */
export function SquadTable({
  people,
  groups,
  statusOf,
  isVerified,
}: {
  people: SquadPerson[];
  groups: { category: string; problems: ListProblem[] }[];
  statusOf: (userId: string, slug: string) => TriState;
  isVerified: (userId: string, slug: string) => boolean;
}) {
  return (
    <div className="max-h-[70vh] overflow-auto border-y border-hairline">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-20 bg-surface">
          <tr className="border-b border-hairline-strong">
            <th scope="col" className="sticky left-0 z-10 bg-surface py-2 pr-3 text-left font-semibold text-text-primary">
              Question
            </th>
            {people.map((p) => (
              <th key={p.id} scope="col" className={cn("px-2 py-2 text-center font-semibold text-text-primary", p.you && "bg-primary-tint")}>
                <PersonLink username={p.you ? null : p.name} className={cn(tallName, "mx-auto flex w-fit max-w-[96px]")}>
                  <span className="truncate" title={p.name}>
                    {p.you ? "You" : p.name}
                  </span>
                </PersonLink>
              </th>
            ))}
            <th scope="col" className="px-2 py-2 text-right font-semibold text-text-primary">
              Solved
            </th>
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.category}>
            <tr className="border-b border-hairline">
              <th scope="colgroup" colSpan={people.length + 2} className="pb-2 pt-5 text-left font-display text-base font-semibold text-text-primary">
                <span className="sticky left-0">{g.category}</span>
              </th>
            </tr>
            {g.problems.map((q) => (
              <tr key={q.title_slug} className="border-b border-hairline">
                <th scope="row" className="sticky left-0 z-10 bg-surface py-1 pr-3 text-left font-medium">
                  <Link
                    href={`/practice/${q.title_slug}`}
                    className="flex min-h-[44px] w-40 items-center text-text-primary underline-offset-[3px] hover:underline sm:w-72 md:min-h-[32px]"
                  >
                    {q.title}
                  </Link>
                </th>
                {people.map((p) => {
                  const status = statusOf(p.id, q.title_slug);
                  const glyph: ProblemStatus =
                    status === "solved" ? (isVerified(p.id, q.title_slug) ? "verified" : "self-reported") : status === "attempted" ? "attempted" : "none";
                  return (
                    <td key={p.id} className="px-2 py-1">
                      <span className="flex justify-center">
                        <StatusGlyph status={glyph} />
                      </span>
                    </td>
                  );
                })}
                <td className="px-2 py-1 text-right text-text-secondary tnum">
                  {people.filter((p) => statusOf(p.id, q.title_slug) === "solved").length} of {people.length}
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
