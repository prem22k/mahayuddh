"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { CodeBlock } from "@/components/approach/CodeBlock";
import { Crumbs } from "@/components/learn/Crumbs";
import { useLearnProgress } from "@/components/learn/useLearnProgress";
import { InlineText } from "@/components/notebook/RichText";
import { chooseCodeLang } from "@/components/primers/CodeTabs";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { LANGUAGES } from "@/content/learn/languages";
import { ROADMAP } from "@/content/primers/roadmap";
import type { LearnOutline } from "@/lib/learn";
import type { PrimerCode, PrimerCodeLang } from "@/types/database";

const SHEET = "rounded-lg border border-hairline-strong bg-surface px-4 py-6 shadow-lifted sm:px-8 md:px-10 md:py-8";

/** A new reader's first page: the same program in three languages, what each is good for, and one choice. */
export function PickLanguage({ basics, samples }: { basics: LearnOutline; samples: { label: string; does: string; code: PrimerCode }[] }) {
  const router = useRouter();
  const { isDone } = useLearnProgress();
  const [label, setLabel] = useState(samples[0].label);
  const sample = samples.find((s) => s.label === label) ?? samples[0];
  const lessons = basics.parts.flatMap((p) => p.lessons);
  const next = lessons.find((l) => !isDone(basics.slug, l.slug)) ?? lessons[0];

  const href = `/learn/${basics.slug}/${next.slug}`;
  // Fetched ahead, so a tap opens it at once: until it arrives nothing on this page shows that one is on its way.
  useEffect(() => router.prefetch(href), [router, href]);

  const pick = (lang: PrimerCodeLang) => {
    chooseCodeLang(lang);
    router.push(href);
  };

  return (
    <div className="mx-auto flex max-w-[776px] flex-col gap-8">
      <header>
        <Crumbs trail={[["Learn", "/learn"], [basics.title, `/learn/${basics.slug}`]]} />
        <h1 className="type-display-md mt-1 text-text-primary">Pick your language</h1>
        <p className="mt-2 max-w-[62ch] text-base leading-[26px] text-text-secondary">
          A programming language is how you write instructions for a computer. You need one to begin. The lessons teach the same ideas in all three, and most
          interviews let you use any of them.
        </p>
      </header>

      <section aria-labelledby="unsure-h" className="rounded-lg bg-pattern-tint p-5 md:p-6">
        <h2 id="unsure-h" className="text-base font-semibold leading-6 text-text-primary">
          Not sure? Take the first line that fits you
        </h2>
        <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-6 text-text-primary marker:text-text-secondary">
          <li className="pl-1">Your college already teaches one of these: pick that one. You&apos;ll practise it twice.</li>
          <li className="pl-1">You want to enter coding contests: pick C++.</li>
          <li className="pl-1">Anything else: pick Python.</li>
        </ol>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] leading-6 text-text-secondary">
          The same program, three ways. {sample.does}
        </p>
        <SegmentedControl
          label="Sample program"
          options={samples.map((s) => ({ value: s.label, label: s.label }))}
          value={label}
          onChange={setLabel}
          className="max-md:h-auto sm:w-[280px]"
        />
      </div>

      {LANGUAGES.map((l) => (
        <section key={l.id} aria-labelledby={`${l.id}-h`} className={SHEET}>
          <div className="flex items-center justify-between gap-4">
            <h2 id={`${l.id}-h`} className="type-title text-text-primary">
              {l.name}
            </h2>
            <button
              type="button"
              onClick={() => pick(l.id)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold leading-5 text-on-primary transition-colors hover:bg-primary-hover md:h-10 md:min-h-0"
            >
              Learn {l.name}
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
          <CodeBlock code={sample.code[l.id]} label={l.name} language={l.id} lineNumbers={false} className="mt-5" />
          <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {[
              ["Good for you", l.good],
              ["The harder part", l.hard],
              ["Where it's used", l.work],
              ["Ready-made tools", l.tools],
            ].map(([term, text]) => (
              <div key={term}>
                <dt className="text-sm font-semibold leading-5 text-text-secondary">{term}</dt>
                <dd className="mt-1 text-[15px] leading-6 text-text-primary">
                  <InlineText text={text} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <section aria-labelledby="road-h" className={SHEET}>
        <h2 id="road-h" className="type-title text-text-primary">
          What happens after you pick
        </h2>
        <ol className="mt-4 divide-y divide-hairline border-y border-hairline">
          {[
            ...basics.parts.map((p) => [p.title, p.lessons.map((l) => l.title).join(", "), `${p.lessons.length} lessons`]),
            [`The ${ROADMAP.length} patterns`, "The ideas behind most interview questions, one at a time, starting from Beginner.", `${ROADMAP.length} lessons`],
          ].map(([title, text, count], i) => (
            <li key={title} className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-3 py-3.5">
              <span className="text-right text-[15px] leading-6 text-text-tertiary tnum">{i + 1}</span>
              <div>
                <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-base font-semibold leading-6 text-text-primary">
                  {title}
                  <span className="text-sm font-normal text-text-secondary tnum">{count}</span>
                </p>
                <p className="mt-0.5 text-sm leading-[22px] text-text-secondary">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[15px] leading-6 text-text-secondary">You can switch language inside any lesson, so this choice isn&apos;t final.</p>
      </section>
    </div>
  );
}
