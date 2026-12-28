import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { GitHubMap } from "@/components/profile/GitHubMap";
import { Bars, Figures } from "@/components/profile/parts";
import { ruled, sheetPad } from "@/components/ui/Paper";
import type { GitHubStats } from "@/lib/profileStats";
import { cn } from "@/lib/utils";

const link = "font-semibold text-pattern underline-offset-[3px] hover:underline";
const num = (n: number) => n.toLocaleString("en-US");

/** What GitHub shows everyone about them: the year as a map, their streak, languages and the projects they pinned there. */
export function GitHubSection({ stats, own, onlyYou, heading }: { stats: GitHubStats; own: boolean; onlyYou: boolean; heading: React.ReactNode }) {
  const figures = [
    { value: stats.total, label: "contributions in all" },
    { value: stats.active, label: "days with one" },
    // A long run that is still going is one number, not the same one twice.
    stats.current > 1 && { value: stats.current, label: "days in a row now" },
    stats.longest > Math.max(1, stats.current) && { value: stats.longest, label: "days in a row at best" },
    stats.pullRequests > 0 && { value: stats.pullRequests, label: `pull request${stats.pullRequests === 1 ? "" : "s"}` },
    stats.stars > 0 && { value: stats.stars, label: `star${stats.stars === 1 ? "" : "s"} on ${own ? "your" : "their"} projects` },
  ].filter((f): f is { value: number; label: string } => !!f);

  return (
    <section aria-labelledby="github-h" className="border-t border-hairline-strong">
      <div className={sheetPad}>
        <h2 id="github-h" className="type-title text-text-primary md:type-display-md">
          {heading}
        </h2>
        {onlyYou && (
          <p className="mt-1 text-[15px] leading-6 text-text-secondary">
            Only you see this.{" "}
            <Link href="/settings?tab=privacy#others-see" className={link}>
              Show it to others
            </Link>
          </p>
        )}
        <div className="mt-5">
          <GitHubMap days={stats.days} />
        </div>
      </div>
      <Figures label="GitHub in numbers" list={figures} className="border-t border-hairline" />
      {(stats.languages.length > 0 || stats.projects.length > 0) && (
        <div className={cn(sheetPad, "grid gap-x-12 gap-y-8 border-t border-hairline lg:grid-cols-2")}>
          {stats.projects.length > 0 && (
            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold leading-7 text-text-primary">Projects</h3>
              <ul className={cn(ruled, "mt-3")}>
                {stats.projects.map((p) => (
                  <li key={p.url} className="py-3 text-[15px] leading-6">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className={cn(link, "inline-flex items-center gap-1.5 max-md:min-h-[32px]")}>
                      {p.name}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
                    </a>
                    {p.about && <p className="line-clamp-2 text-text-primary">{p.about}</p>}
                    <p className="text-sm leading-5 text-text-secondary">{[p.language, p.stars > 0 && `${num(p.stars)} star${p.stars === 1 ? "" : "s"}`].filter(Boolean).join(", ")}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {stats.languages.length > 0 && (
            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold leading-7 text-text-primary">Languages</h3>
              <p className="mb-4 mt-1 text-sm leading-5 text-text-secondary">By how much code is in {own ? "your" : "their"} own public projects.</p>
              <Bars list={stats.languages.map((l) => ({ name: l.name, value: l.share }))} unit="%" />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
