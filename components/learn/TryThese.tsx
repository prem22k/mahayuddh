"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, ExternalLink } from "lucide-react";
import { CodeBlock } from "@/components/approach/CodeBlock";
import { InlineText } from "@/components/notebook/RichText";
import { HackerRankActions } from "@/components/practice/HackerRankActions";
import { useMyStatuses } from "@/components/practice/useMyStatuses";
import { useCodeLang } from "@/components/primers/CodeTabs";
import { DifficultyBadgeNew } from "@/components/ui/Badge";
import { Fold } from "@/components/ui/Fold";
import { ruled, SheetHeading } from "@/components/ui/Paper";
import { StatusGlyph } from "@/components/ui/ProblemRow";
import { starterPrograms } from "@/content/learn/basics/hackerrank";
import type { LearnLessonDoc } from "@/lib/learn";
import { hackerRankKeyOf } from "@/lib/platforms";
import { cn } from "@/lib/utils";

type Item = NonNullable<LearnLessonDoc["practice"]>[number];

interface Props {
  items?: Item[];
  newToHackerRank?: boolean;
  /** SQL lessons: the practice page for this part. */
  more?: { href: string; label: string };
}

/** "Now try these": the reader's language only, easiest first. Never a gate. */
export function TryThese(props: Props) {
  const lang = useCodeLang();
  const items = (props.items ?? []).filter((q) => !q.lang || q.lang === lang);
  if (!items.length && !props.more) return null;
  // Keyed so the open question is picked again for the new language.
  return <List key={lang} {...props} items={items} />;
}

function List({ items, newToHackerRank, more }: Props & { items: Item[] }) {
  const lang = useCodeLang();
  const { ready, solved, glyph } = useMyStatuses({ hackerRank: true });
  const ours = items.filter((q) => q.hint);
  const key = (q: Item) => hackerRankKeyOf(q.href) ?? q.href;
  const next = ready ? ours.find((q) => !solved(key(q))) : ours[0];
  // Picked once, so marking a question solved doesn't shut it on the reader.
  const [start, setStart] = useState<string | null>(null);
  if (ready && start === null) setStart(next?.href ?? "");

  const note = more
    ? "The practice page has hints for each one, so you're never stuck for long."
    : !ours.length
      ? undefined
      : newToHackerRank
        ? "These open on HackerRank, a free site with small exercises. You need a free account there. Write your answer in its editor, run it to try it, then submit it."
        : "Small exercises on HackerRank. Mark each one here when it's done.";

  return (
    <section aria-labelledby="practice-h" className="font-sans">
      <SheetHeading id="practice-h" title="Now try these" note={note} />
      {items.length > 0 && (
        <ol className={cn("mt-4", ruled)}>
          {items.map((q) => (
            <li key={q.href} className="font-sans">
              {q.hint && q.difficulty ? (
                <details name="try" open={q.href === (start ?? ours[0].href)} className="group">
                  <summary className="flex min-h-[52px] cursor-pointer list-none items-center gap-3 py-2 [&::-webkit-details-marker]:hidden">
                    {ready && <StatusGlyph status={glyph(key(q))} />}
                    <span className="min-w-0 flex-1 text-base font-medium leading-6 text-text-primary group-open:font-semibold group-hover:text-pattern">
                      {/* The highlighter marks where you are. */}
                      <span className={q === next ? "-mx-1 rounded-xs bg-primary-tint px-1" : undefined}>{q.title}</span>
                    </span>
                    <DifficultyBadgeNew difficulty={q.difficulty} size="sm" />
                    <ChevronDown className="h-4 w-4 shrink-0 text-text-tertiary transition-transform group-open:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
                  </summary>
                  <div className="flex flex-col gap-4 pb-6 pt-1">
                    <p className="max-w-[62ch] font-display text-base leading-[26px] text-text-primary">
                      <InlineText text={q.note} />
                    </p>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                      <HackerRankActions q={{ slug: key(q), title: q.title, difficulty: q.difficulty, hackerRank: q.href }} quiet />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Fold label="Hint">
                        <p className="text-[15px] leading-6 text-text-primary">
                          <InlineText text={q.hint} />
                        </p>
                      </Fold>
                      {q.watch && (
                        <Fold label="Not accepted?">
                          <p className="text-[15px] leading-6 text-text-primary">
                            <InlineText text={q.watch} />
                          </p>
                        </Fold>
                      )}
                    </div>
                  </div>
                </details>
              ) : (
                <a
                  href={q.hints ?? q.href}
                  {...(!q.hints && { target: "_blank", rel: "noopener noreferrer" })}
                  className="group flex items-start justify-between gap-4 py-3.5"
                >
                  <span>
                    <span className="block text-base font-semibold leading-6 text-text-primary group-hover:text-pattern">{q.title}</span>
                    <span className="block text-[15px] leading-6 text-text-secondary">{q.note}</span>
                  </span>
                  {!q.hints && <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-text-tertiary" strokeWidth={1.75} aria-label="Opens in a new tab" />}
                </a>
              )}
            </li>
          ))}
        </ol>
      )}
      {more && (
        <Link href={more.href} className="mt-4 inline-flex min-h-[44px] items-center text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline">
          {more.label}
        </Link>
      )}
      {ours.length > 0 && (
        <div className="mt-4">
          <Fold label="The editor is empty. What do I write?">
            <CodeBlock code={starterPrograms[lang]} language={lang} lineNumbers={false} />
            <p className="mt-3 text-[15px] leading-6 text-text-secondary">
              HackerRank runs your program many times with different input, so read it, don&apos;t type the numbers in.
            </p>
          </Fold>
        </div>
      )}
    </section>
  );
}
