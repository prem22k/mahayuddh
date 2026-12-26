import React from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Monogram, Wordmark } from "@/components/landing/Brand";
import { LessonPeek, SqlTry, type LevelPeek } from "@/components/landing/Tryouts";
import { InlineText } from "@/components/notebook/RichText";
import { Recipe } from "@/components/primers/Recipe";
import { Fold } from "@/components/ui/Fold";
import { ruled } from "@/components/ui/Paper";
import { cn } from "@/lib/utils";

export interface LandingContent {
  lesson: { title: string; href: string; levels: LevelPeek[] };
  /** What's in the book, with counts taken from the content itself. */
  contents: { title: string; text: string; count: string; href: string }[];
  recipe: React.ComponentProps<typeof Recipe>;
  hints: { about: string; spot: string; decide: { name: string; pick: string }[]; href: string };
  sql: { setup: string; query: string; rows: [name: string, city: string][] };
}

const SIGNUP = "/login?mode=signup";
const FIRST_LESSON = "/learn/start";

const wrap = "mx-auto w-full max-w-[1200px] px-4 md:px-8";
const h2 = "text-balance font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.015em] text-text-primary md:text-[36px]";
const body = "text-[17px] leading-7 text-text-secondary";
const penLink = "inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] hover:underline";
const gold =
  "inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed";
const quiet =
  "inline-flex h-12 items-center justify-center rounded-md border border-hairline-strong bg-surface px-5 text-base font-semibold text-text-primary transition-colors hover:bg-surface-raised";

/**
 * The public landing: the app's own book, open on a real lesson. Everything
 * that looks usable is: the figure steps, the hints open, the query runs.
 * The squad is made up, and says so. No claims about users or results.
 */
export function Landing({ lesson, contents, recipe, hints, sql }: LandingContent) {
  return (
    <div className="flex min-h-screen flex-col text-text-primary">
      <header className={cn(wrap, "flex h-16 items-center justify-between gap-3")}>
        <Wordmark />
        <nav aria-label="Main" className="flex items-center gap-1 text-[15px] font-semibold leading-6">
          {[
            ["Learn", "/learn", "max-md:hidden"],
            ["Practice", "/practice", "max-md:hidden"],
            ["Sign in", "/login", ""],
          ].map(([label, href, cls]) => (
            <Link key={href} href={href} className={cn("inline-flex min-h-[44px] items-center px-3 text-text-secondary transition-colors hover:text-text-primary", cls)}>
              {label}
            </Link>
          ))}
          <Link href={SIGNUP} className="ml-1 inline-flex h-11 items-center rounded-md border border-hairline-strong bg-surface px-4 text-text-primary transition-colors hover:bg-surface-raised md:h-10">
            Join free
          </Link>
        </nav>
      </header>

      <main className="flex flex-col gap-20 pb-20 pt-4 md:gap-28 md:pb-28 md:pt-8">
        {/* The open book: what it is on the left page, a lesson to try on the right. */}
        <section aria-labelledby="hero-h" className={cn(wrap, "grid max-lg:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]")}>
          <div className="flex flex-col justify-center lg:mt-[59px] lg:rounded-l-lg lg:border lg:border-r-0 lg:border-hairline-strong lg:bg-surface lg:px-12 lg:py-10 lg:shadow-lifted">
            <h1 id="hero-h" className="text-balance font-display text-[42px] font-semibold leading-[1.06] tracking-[-0.025em] text-text-primary md:text-[60px]">
              Learn DSA <span className="highlighted whitespace-nowrap">from zero,</span> with your friends.
            </h1>
            <p className={cn(body, "mt-5 max-w-[46ch]")}>
              Never written code? Start with your first line in C++, Java or Python. Then learn the ideas behind most interview questions, and practise them together.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link href={SIGNUP} className={gold}>
                Create free account
              </Link>
              <Link href={FIRST_LESSON} className={quiet}>
                Try a lesson first
              </Link>
            </div>
            <p className="mt-4 text-sm leading-5 text-text-secondary">Lessons are open to everyone. You don&apos;t need a LeetCode account.</p>
          </div>
          <LessonPeek title={lesson.title} levels={lesson.levels}>
            <Link href={lesson.href} className={cn(penLink, "mt-auto self-start pt-3")}>
              Read the whole lesson
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </Link>
          </LessonPeek>
        </section>

        <section aria-labelledby="inside-h" className={cn(wrap, "grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]")}>
          <div>
            <h2 id="inside-h" className={h2}>
              What&apos;s inside
            </h2>
            <p className={cn(body, "mt-3 max-w-[40ch]")}>Go from top to bottom, or open the part you need.</p>
          </div>
          <ul className={cn(ruled, "border-hairline-strong")}>
            {contents.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="group grid gap-x-6 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline">
                  <span className="font-display text-xl font-semibold leading-7 text-text-primary group-hover:text-pattern">{c.title}</span>
                  <span className="text-[15px] leading-6 text-text-secondary tnum max-sm:order-last">{c.count}</span>
                  <span className="max-w-[58ch] text-base leading-[26px] text-text-secondary">{c.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pattern-h" className={wrap}>
          <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted">
            <div className="px-4 py-8 sm:px-8 md:px-12 md:py-12">
              <h2 id="pattern-h" className={cn(h2, "max-w-[20ch]")}>
                Learn one pattern. Solve many questions.
              </h2>
              <p className={cn(body, "mb-8 mt-3 max-w-[62ch]")}>
                We don&apos;t teach one answer at a time. A pattern has steps that never change and a few choices you make. Here are three different questions, solved by the same
                sliding window.
              </p>
              <Recipe {...recipe} />
            </div>
            <div className="grid gap-x-16 gap-y-6 border-t border-hairline-strong px-4 py-8 sm:px-8 md:px-12 md:py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div>
                <h2 className={h2}>Stuck? Open one hint.</h2>
                <p className={cn(body, "mt-3 max-w-[44ch]")}>
                  Every practice question has hints that open one at a time. They help you find the answer yourself, so the next question is easier.
                </p>
              </div>
              <div>
                <p className="mb-4 font-display text-lg leading-7 text-text-primary">
                  <InlineText text={hints.about} />
                </p>
                <div className="flex flex-col gap-2">
                  <Fold label="Hint 1: why does this pattern fit?" open>
                    <p className="text-[15px] leading-6 text-text-primary">
                      <InlineText text={hints.spot} />
                    </p>
                  </Fold>
                  <Fold label="Hint 2: what do I decide?">
                    <dl className="flex flex-col gap-3">
                      {hints.decide.map((d) => (
                        <div key={d.name} className="grid gap-x-5 text-[15px] leading-6 text-text-primary sm:grid-cols-[132px_minmax(0,1fr)]">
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
          </div>
        </section>

        <section aria-label="SQL and squads" className={wrap}>
          <div className="grid rounded-lg border border-hairline-strong bg-surface shadow-lifted lg:grid-cols-2 lg:divide-x lg:divide-hairline">
            <div className="min-w-0 px-4 py-8 sm:px-8 md:px-12 md:py-12">
              <h2 className={h2}>SQL, by running it</h2>
              <p className={cn(body, "mb-5 mt-3")}>
                This query asks for every student who lives in Hyderabad. Press Run. Then change the city to Pune and run it again.
              </p>
              <table className="mb-4 w-full max-w-[320px] text-left text-[15px] leading-6">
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
              <SqlTry setup={sql.setup} query={sql.query} />
            </div>
            <div className="min-w-0 border-hairline-strong px-4 py-8 max-lg:border-t sm:px-8 md:px-12 md:py-12">
              <h2 className={h2}>Practise with your squad</h2>
              <p className={cn(body, "mb-5 mt-3")}>
                Start a squad with your friends and see who solved today&apos;s question, and how fast. Their code stays hidden until you&apos;ve tried it yourself, or you choose to look.
              </p>
              <SquadExample />
              <p className="mt-4 text-[15px] leading-6 text-text-secondary">
                Got an invite code?{" "}
                <Link href={SIGNUP} className="font-semibold text-pattern underline-offset-[3px] hover:underline">
                  Join free
                </Link>{" "}
                and enter it when we ask about your squad.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="start-h" className={cn(wrap, "flex flex-col gap-x-10 gap-y-6 lg:flex-row lg:items-end lg:justify-between")}>
          <div>
            <h2 id="start-h" className="text-balance font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.02em] text-text-primary md:text-[48px]">
              Write your first line today.
            </h2>
            <p className={cn(body, "mt-3 max-w-[52ch]")}>An account remembers where you stopped and keeps your streak. It&apos;s free.</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link href={SIGNUP} className={gold}>
              Create free account
            </Link>
            <Link href={FIRST_LESSON} className={quiet}>
              Open the first lesson
            </Link>
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-hairline-strong">
        <div className={cn(wrap, "flex flex-col gap-2 py-6 md:flex-row md:items-center md:justify-between")}>
          <p className="flex items-center gap-2">
            <Monogram size="sm" />
            <span className="font-display text-[15px] font-[650] tracking-[-0.02em]">Mahayuddh</span>
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            {[
              ["Learn", "/learn"],
              ["Practice", "/practice"],
              ["Privacy", "/privacy"],
              ["Terms", "/terms"],
              ["Sign in", "/login"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="inline-flex min-h-[44px] items-center text-sm leading-5 text-text-secondary transition-colors hover:text-text-primary">
                {label}
              </Link>
            ))}
          </nav>
        </div>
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
