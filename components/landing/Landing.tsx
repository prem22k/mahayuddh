import React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Monogram } from "@/components/landing/Brand";
import type { BookIndex } from "@/components/landing/facts";
import { PageOne } from "@/components/landing/PageOne";
import { First } from "@/components/landing/shelf/First";
import { LessonPeek, SqlTry, type LevelPeek } from "@/components/landing/Tryouts";
import { InlineText } from "@/components/notebook/RichText";
import { Recipe } from "@/components/primers/Recipe";
import { Fold } from "@/components/ui/Fold";
import { SEASON_ENDS } from "@/lib/rewindSeason";
import { cn } from "@/lib/utils";
import clothA from "@/components/book/cloth.avif";
import clothW from "@/components/book/cloth.webp";
import { SIGNUP } from "./bookName";
import { either } from "./either";
import grainA from "./paper.avif";
import grainW from "./paper.webp";
import comeback from "./season/the-comeback.webp";
import greedy from "./season/the-greedy-way.webp";
import night from "./season/the-night-shift.webp";
import css from "./page.module.css";

export interface LandingContent {
  lesson: { title: string; href: string; levels: LevelPeek[] };
  /** What's in the book, with counts taken from the content itself. */
  contents: { title: string; text: string; count: string; href: string }[];
  recipe: React.ComponentProps<typeof Recipe>;
  hints: { about: string; spot: string; decide: { name: string; pick: string }[]; href: string };
  sql: { setup: string; query: string; rows: [name: string, city: string][] };
  index: BookIndex;
  /** Around New Year, when everyone's year has a title to show. */
  season: boolean;
}

const h2 = "text-balance font-display text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[48px]";
const body = "text-[17px] leading-7 text-text-secondary";
const penLink = "inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline";
const gold =
  "inline-flex h-14 items-center justify-center rounded-md bg-primary px-8 text-lg font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed";

/** One page of the book, with its number at the foot. */
function Page({ n, id, children }: { n: number; id: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn(css.paper, css.page)}>
      <div className="max-w-[1180px]">{children}</div>
      <span className={css.folio}>{n}</span>
    </section>
  );
}

/**
 * The public landing: a book called How I Learned to Code, by whoever is
 * reading. Its pages are real pieces of the app: the first program runs, the
 * figure steps, the hints open, the query answers. The books on the shelf and
 * the squad are made up, and say so. No claims about users or results.
 */
export function Landing({ lesson, contents, recipe, hints, sql, index, season }: LandingContent) {
  return (
    <div className={cn(css.book, "text-text-primary")} style={{ "--grain": either(grainA, grainW), "--cloth": either(clothA, clothW) } as React.CSSProperties}>
      <main>
        <First />
        <PageOne />

        <Page n={2} id="contents-h">
          <div className="grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <h2 id="contents-h" className={h2}>
              Contents
            </h2>
            <ul className="lg:-mt-3">
              {contents.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className="group block py-3.5 md:py-5">
                    <span className="flex items-baseline gap-2.5">
                      <span className="font-display text-[22px] font-semibold leading-8 group-hover:text-pattern md:text-[28px] md:leading-9">{c.title}</span>
                      <span aria-hidden className="min-w-4 flex-1 border-b-2 border-dotted border-hairline-strong" />
                      <span className="text-[15px] leading-6 tnum md:text-[17px]">{c.count}</span>
                    </span>
                    <span className={cn(body, "mt-0.5 block max-w-[58ch]")}>{c.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Page>

        <Page n={3} id="figure-h">
          <div className="grid gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div>
              <h2 id="figure-h" className={h2}>
                One idea, told three ways
              </h2>
              <p className={cn(body, "mt-4 max-w-[44ch]")}>This is a real lesson. Say how much you know, and it uses other words and another example. The picture moves one step at a time, when you say so.</p>
            </div>
            <LessonPeek title={lesson.title} levels={lesson.levels}>
              <Link href={lesson.href} className={cn(penLink, "mt-auto self-start pt-3")}>
                Read the whole lesson
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </Link>
            </LessonPeek>
          </div>
        </Page>

        <Page n={4} id="pattern-h">
          <h2 id="pattern-h" className={cn(h2, "max-w-[20ch]")}>
            Learn one pattern. Solve many questions.
          </h2>
          <p className={cn(body, "mb-8 mt-4 max-w-[62ch]")}>
            A pattern has steps that never change and a few choices you make. Here are three different questions, solved by the same sliding window.
          </p>
          <Recipe {...recipe} />
          <div className="mt-12 grid gap-x-16 gap-y-6 border-t border-hairline-strong pt-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div>
              <h3 className="font-display text-[26px] font-semibold leading-8 tracking-[-0.015em]">Stuck? Open one hint.</h3>
              <p className={cn(body, "mt-3 max-w-[44ch]")}>Every practice question has hints that open one at a time. They help you find the answer yourself, so the next question is easier.</p>
            </div>
            <div>
              <p className="mb-4 font-display text-lg leading-7">
                <InlineText text={hints.about} />
              </p>
              <div className="flex flex-col gap-2">
                <Fold label="Hint 1: why does this pattern fit?" open>
                  <p className="text-[15px] leading-6">
                    <InlineText text={hints.spot} />
                  </p>
                </Fold>
                <Fold label="Hint 2: what do I decide?">
                  <dl className="flex flex-col gap-3">
                    {hints.decide.map((d) => (
                      <div key={d.name} className="grid gap-x-5 text-[15px] leading-6 sm:grid-cols-[132px_minmax(0,1fr)]">
                        <dt className="font-semibold">{d.name}</dt>
                        <dd>
                          <InlineText text={d.pick} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Fold>
              </div>
              <Link href={hints.href} className={cn(penLink, "mt-2")}>
                See this question in practice
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </Link>
            </div>
          </div>
        </Page>

        <Page n={5} id="sql-h">
          <div className="grid gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div>
              <h2 id="sql-h" className={h2}>
                Ask a real database
              </h2>
              <p className={cn(body, "mb-6 mt-4 max-w-[44ch]")}>This query asks for every student who lives in Hyderabad. Press Run. Then change the city to Pune and run it again.</p>
              <table className="w-full max-w-[320px] text-left text-[15px] leading-6">
                <caption className="pb-1.5 text-left text-sm leading-5 text-text-secondary">A few rows of the students table</caption>
                <thead className="border-y border-hairline-strong">
                  <tr>
                    <th scope="col" className="py-1 font-semibold">name</th>
                    <th scope="col" className="py-1 font-semibold">city</th>
                  </tr>
                </thead>
                <tbody>
                  {sql.rows.map(([name, city]) => (
                    <tr key={name} className="border-b border-hairline">
                      <td className="py-1">{name}</td>
                      <td className="py-1">{city}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <SqlTry setup={sql.setup} query={sql.query} />
          </div>
        </Page>

        <Page n={6} id="squad-h">
          <div className="grid gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div>
              <h2 id="squad-h" className={h2}>
                Practise with your squad
              </h2>
              <p className={cn(body, "mt-4 max-w-[44ch]")}>
                Start a squad with your friends and see who solved today&apos;s question, and how fast. Their code stays hidden until you&apos;ve tried it yourself, or you choose to look.
              </p>
            </div>
            <SquadExample />
          </div>
        </Page>

        <Page n={7} id="index-h">
          <h2 id="index-h" className={h2}>
            Index
          </h2>
          <p className={cn(body, "mt-4 max-w-[62ch]")}>
            {index.total.toLocaleString("en-IN")} questions from {index.sites.slice(0, -1).join(", ")} and {index.sites.at(-1)}. Solve them on their own sites and keep count here. The company names lead to what each hiring test asks.
          </p>
          <div className="mt-8 columns-[136px] gap-x-6 md:mt-12 md:columns-[230px] md:gap-x-8">
            {index.letters.map(({ letter, entries }) => (
              <div key={letter} className="break-inside-avoid pb-5">
                <h3 className="font-display text-[22px] font-semibold leading-8">{letter}</h3>
                <ul>
                  {entries.map((e) => (
                    <li key={e.name} className="pl-4 -indent-4 text-[15px] leading-6">
                      {e.name}, <span className="text-text-secondary tnum">{e.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Page>

        {season && (
          <section aria-labelledby="year-h" className="overflow-hidden border-t border-hairline-strong px-5 py-16 md:py-24">
            <div className="mx-auto grid max-w-[1180px] items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
              <div className="max-lg:order-last max-lg:text-center">
                <h2 id="year-h" className={h2}>
                  What was your 2026 called?
                </h2>
                <p className={cn(body, "mx-auto mt-4 max-w-[44ch] lg:mx-0")}>If you practised on LeetCode this year, your year has a title, and it is true. See it until {SEASON_ENDS}.</p>
                <Link href="/rewind?via=welcome" className={cn(penLink, "mt-1 text-[17px]")}>
                  See mine
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </Link>
              </div>
              <div className="flex justify-center max-lg:-mx-10">
                {[
                  { photo: comeback, title: "The Comeback", place: "translate-x-[18%] translate-y-[5%] -rotate-6" },
                  { photo: night, title: "The Night Shift", place: "z-10" },
                  { photo: greedy, title: "The Greedy Way", place: "-translate-x-[18%] translate-y-[5%] rotate-6" },
                ].map(({ photo, title, place }) => (
                  // eslint-disable-next-line @next/next/no-img-element -- already cut to size
                  <img key={title} src={photo.src} width={photo.width} height={photo.height} alt={`A book called ${title}`} loading="lazy" className={cn("h-auto w-[38%] max-w-[250px]", place)} />
                ))}
              </div>
            </div>
          </section>
        )}

        <section aria-labelledby="back-h" className={cn(css.back, "text-surface")}>
          <div className="flex max-w-[1180px] flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 id="back-h" className="max-w-[15ch] text-balance font-display text-[42px] font-semibold leading-[1.05] tracking-[-0.025em] text-[#f7dc93] md:text-[68px]">
                The other pages are yours to write.
              </h2>
              <p className="mt-5 max-w-[46ch] font-display text-[19px] leading-[30px] md:text-[21px] md:leading-8">
                This book begins with someone who has never written code. It has a lesson for every step after that, and room beside it for the books of your friends.
              </p>
            </div>
            <div className="shrink-0">
              <p className="mb-5 inline-block rounded-xs bg-surface px-3 py-2 font-mono text-text-primary">
                <span className="block text-xl font-semibold leading-6">MRP ₹0.00</span>
                <span className="block text-xs leading-4">(incl. of all taxes)</span>
              </p>
              <Link href={SIGNUP} className={cn(gold, "flex focus-visible:outline-surface")}>
                Keep this book
              </Link>
              <p className="mt-3 text-[15px] leading-6">You don&apos;t need a LeetCode account.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-2 px-5 py-6 md:flex-row md:items-center md:justify-between md:px-10">
        <p className="flex items-center gap-2">
          <Monogram size="sm" />
          <span className="font-display text-[15px] font-[650] tracking-[-0.02em]">Mahayuddh</span>
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          {[
            ["Privacy", "/privacy"],
            ["Terms", "/terms"],
            ["Sign in", "/login"],
          ].map(([label, href]) => (
            <Link key={href} href={href} className="inline-flex min-h-[44px] items-center text-sm leading-5 text-text-secondary transition-colors hover:text-text-primary">
              {label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const SQUAD = [
  { name: "Priya", time: "14:22", verified: true, week: [1, 1, 1, 1, 1, 1, 1] },
  { name: "Rahul", time: "21:07", verified: true, week: [1, 1, 0, 1, 1, 1, 1] },
  { name: "Meera", time: "32:40", verified: false, week: [1, 0, 1, 1, 0, 1, 1] },
  { name: "Arjun", time: null, verified: false, week: [0, 1, 1, 1, 1, 1, 0] },
];

const weekRow = "flex shrink-0 gap-1";
const dayBox = "w-5 sm:w-6";

function SquadExample() {
  return (
    <figure className="rounded-lg border border-hairline-strong bg-well px-4 pb-2 pt-3 md:px-5">
      <figcaption className="flex items-baseline justify-between gap-4 pb-3 text-sm leading-5 text-text-secondary">
        <span>
          Today: <span className="font-semibold text-text-primary">Coin Change II</span>
        </span>
        <span>Example squad</span>
      </figcaption>
      <div aria-hidden className={cn(weekRow, "justify-end border-t border-hairline pt-1.5 text-center text-xs leading-4 text-text-secondary")}>
        {DAYS.map((d, i) => (
          <span key={i} className={dayBox}>
            {d}
          </span>
        ))}
      </div>
      <ul className="divide-y divide-hairline">
        {SQUAD.map((p) => (
          <li key={p.name} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="text-base font-semibold leading-6 text-text-primary">{p.name}</p>
              <p className={cn("text-sm leading-5 tnum", p.verified ? "text-verified" : "text-text-secondary")}>
                {p.time ? `${p.time}, ${p.verified ? "verified" : "self-reported"}` : "Not yet"}
              </p>
            </div>
            <div role="img" aria-label={`Solved ${p.week.filter(Boolean).length} of the last 7 days`} className={weekRow}>
              {p.week.map((done, i) => (
                <span key={i} className={cn(dayBox, "flex h-5 items-center justify-center rounded-xs sm:h-6", done ? "bg-verified text-surface" : "border border-hairline-strong")}>
                  {!!done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}
