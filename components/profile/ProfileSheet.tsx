import React from "react";
import Link from "next/link";
import { ChevronDown, ExternalLink, Star } from "lucide-react";
import { BookPortrait } from "@/components/book/Portrait";
import { GitHubSection } from "@/components/profile/GitHubSection";
import { MyPicture } from "@/components/profile/MyPicture";
import { Bars, Figures } from "@/components/profile/parts";
import { RatingGraph } from "@/components/profile/RatingGraph";
import { monthYear } from "@/components/proof/stamp";
import { Avatar } from "@/components/ui/Avatar";
import { ruled, sheetPad, SheetHeading } from "@/components/ui/Paper";
import type { ProfileView } from "@/lib/data/profileRecord.server";
import { monthRows, type MonthRow, type PatternChapter, type ProfilePart, type ProfileRecord, type RecordSite, type SiteCount } from "@/lib/profileRecord";
import { longestRun } from "@/lib/profileStats";
import { CONNECT_SITES, siteInfo, siteName, statsTotal } from "@/lib/siteAccounts";
import { squadDayKeyFromISO } from "@/lib/squadDays";
import { cn } from "@/lib/utils";

export const profileLink = "inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline md:min-h-0";
const small = "text-sm leading-5 text-text-secondary";
const ONLY_YOU = "Only you see this.";
const head = "pb-1 text-right text-[13px] font-medium leading-5 text-text-secondary";
const num = (n: number) => n.toLocaleString("en-US");
const many = (n: number, word: string) => `${num(n)} ${word}${n === 1 ? "" : "s"}`;

/**
 * A profile: who it is, their twelve months as a register, and what the sites
 * they solve on say. /profile shows your own, /u/[username] what others get.
 */
export function ProfileSheet({
  view,
  own,
  actions,
  children,
}: {
  view: ProfileView;
  /** Your own page: marks nobody checked, hidden parts, and what fills an empty one. */
  own: boolean;
  actions: React.ReactNode;
  /** More sections under these, each with its own line on top. */
  children?: React.ReactNode;
}) {
  const { record, marks, chapters } = view;
  const { solved, ratings, sites } = record;
  const onlyYou = (part: ProfilePart) => own && !!record.hidden?.includes(part);

  // Others don't see a heading with nothing under it.
  const year = marks && (own || marks.size > 0 || view.leetcode === "failed") && <Year view={view} own={own} onlyYou={onlyYou("activity")} />;
  const contests = view.history.length > 0 && <Contests view={view} onlyYou={onlyYou("ratings") || onlyYou("sites")} />;
  const patterns = chapters && (own || view.topics || chapters.some((c) => c.started > 0)) && <Patterns view={view} chapters={chapters} own={own} onlyYou={onlyYou("patterns")} />;
  const side = [
    solved && (own || solved.length > 0) && <Solved key="solved" list={solved} leetcode={view.leetcode} own={own} onlyYou={onlyYou("solved")} />,
    view.badges.length > 0 && <Badges key="badges" list={view.badges} onlyYou={onlyYou("solved")} />,
    ratings && (own || ratings.length > 0) && <Ratings key="ratings" list={ratings} onlyYou={onlyYou("ratings")} />,
    sites && (own || sites.length > 0) && <Accounts key="sites" list={sites} own={own} addGitHub={view.addGitHub} onlyYou={onlyYou("sites")} />,
  ].filter(Boolean);
  const main = !!(year || contests || patterns);
  const both = side.length > 0 && main;
  const any = main || side.length > 0;
  const { github } = view;
  // Only what the parts below say, so a hidden part has no number up here either.
  const run = longestRun(marks?.keys() ?? []);
  const total = solved?.reduce((n, s) => n + s.easy + s.medium + s.hard + s.unrated, 0) ?? 0;
  const started = chapters?.reduce((n, c) => n + c.started, 0) ?? 0;
  const figures = [
    { value: total, label: `question${total === 1 ? "" : "s"} solved` },
    { value: view.contests ?? 0, label: `contest${view.contests === 1 ? "" : "s"}` },
    { value: run > 1 ? run : 0, label: "days in a row at best" },
    { value: started, label: `pattern${started === 1 ? "" : "s"} started` },
  ].filter((f) => f.value > 0);
  const since = <p className="text-[15px] leading-5 text-text-secondary">On Mahayuddh since {monthYear(record.joined)}</p>;

  return (
    <article className="rounded-lg border border-hairline-strong bg-surface shadow-lifted">
      <header className={cn(sheetPad, "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-3 sm:gap-x-8 md:grid-rows-[auto_1fr]")}>
        <h1
          className={cn(
            "break-words font-display font-semibold tracking-[-0.015em] text-text-primary max-md:col-span-2",
            // "Venkatanarasimharaju" has to fit a phone in one piece.
            /\S{18}/.test(record.name) ? "text-[23px]" : "text-[28px]",
            "leading-[34px] md:text-[34px] md:leading-[41px]"
          )}
        >
          {record.name}
        </h1>
        <div className="flex flex-col gap-4">
          {own ? (
            <MyPicture name={record.name} src={record.avatar} className="h-12 w-12 text-base md:h-16 md:w-16 md:text-lg">
              {since}
            </MyPicture>
          ) : (
            <div className="flex items-center gap-4">
              <Avatar name={record.name} src={record.avatar} className="h-12 w-12 text-base md:h-16 md:w-16 md:text-lg" />
              {since}
            </div>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">{actions}</div>
        </div>
        <BookPortrait name={record.name} className="-my-1 h-[132px] w-[104px] md:col-start-2 md:row-span-2 md:row-start-1 md:h-[164px] md:w-[132px]" />
      </header>

      {figures.length > 1 && <Figures label="In numbers" list={figures} className="border-t border-hairline-strong" />}
      {any && (
        <div className={cn("border-t border-hairline-strong", both && "xl:grid xl:grid-cols-[minmax(0,1fr)_320px]")}>
          {main && (
            <div className="min-w-0 divide-y divide-hairline-strong">
              {year}
              {contests}
              {patterns}
            </div>
          )}
          {side.length > 0 && (
            <div
              className={cn(
                "space-y-8 px-4 py-6 sm:px-8 md:py-8",
                both && "bg-surface-raised max-xl:border-t xl:border-l xl:px-6",
                both && "border-hairline-strong",
                both && !children && !github && "rounded-b-lg xl:rounded-bl-none"
              )}
            >
              {side}
            </div>
          )}
        </div>
      )}
      {github && (
        <GitHubSection
          stats={github}
          own={own}
          onlyYou={onlyYou("github")}
          heading={
            <>
              <Highlight>{many(github.recent, "contribution")}</Highlight> on GitHub in the last 12 months.
            </>
          }
        />
      )}
      {children}
      {!any && !github && !children && (
        <p className={cn(sheetPad, "border-t border-hairline-strong text-[15px] leading-6 text-text-secondary")}>@{record.name} has nothing to show here yet.</p>
      )}
    </article>
  );
}

function Year({ view, own, onlyYou }: { view: ProfileView; own: boolean; onlyYou: boolean }) {
  const { record, leetcode } = view;
  const marks = [...view.marks!.values()];
  const checked = marks.filter((m) => m === "checked").length;
  const mine = marks.length - checked;
  const rows = monthRows(view.marks!, squadDayKeyFromISO(record.joined), record.today);
  // An empty register would say they did nothing, and we don't know that.
  const unread = marks.length === 0 && leetcode === "failed";
  const step = onlyYou || record.sites?.length ? null : leetcode === "prove" ? "Prove your LeetCode name" : "Connect a site";

  return (
    <section aria-labelledby="year-h" className={cn(sheetPad, "min-w-0")}>
      <h2 id="year-h" className="type-title text-text-primary md:type-display-md">
        {marks.length ? (
          <>
            Practised on <Highlight>{many(marks.length, "day")}</Highlight> in the last 12 months.
          </>
        ) : unread ? (
          "Days of practice"
        ) : (
          "Your first page is ready."
        )}
      </h2>
      {onlyYou && <p className="mt-1 text-[15px] leading-6 text-text-secondary">{ONLY_YOU}</p>}
      {!unread && <Register rows={rows} own={own} />}
      <div className={cn(small, "mt-4 max-w-[62ch] space-y-2 text-pretty empty:hidden")}>
        {unread ? null : marks.length === 0 ? (
          <div className="text-[15px] leading-6">
            <p>
              A day gets a mark when you solve a question or read a lesson.
              {rows[0].days.length - rows[0].before === 1 && " Today is the first box."}
            </p>
            {!record.sites?.length && (
              <p className="mt-1">
                New to this?{" "}
                <Link href="/learn/start" className={profileLink}>
                  Start with your first lesson
                </Link>
              </p>
            )}
          </div>
        ) : !own ? (
          <p>Every mark was checked with the site. Nothing was typed in by hand.</p>
        ) : checked === 0 ? (
          <p>
            {mine === 1 ? "Only you see this day. It is" : "Only you see these days. They are"} from what you did here or marked yourself.
            {step && ` ${step}, and others see the days you solve there.`}
          </p>
        ) : (
          mine > 0 &&
          !onlyYou && (
            <p>
              Others see the {num(checked)} filled {checked === 1 ? "one" : "ones"}. The {num(mine)} outlined {mine === 1 ? "one is" : "ones are"} from what you did here or marked yourself.
            </p>
          )
        )}
        {leetcode === "yes" && checked > 0 && <p>A LeetCode day starts at 5:30 in the morning, and tries that didn&apos;t pass count too.</p>}
        {leetcode === "failed" && <p>LeetCode didn&apos;t answer, so {unread ? "the days can't be shown now" : "some days may be missing"}. Try again later.</p>}
      </div>
    </section>
  );
}

const Highlight = ({ children }: { children: React.ReactNode }) => (
  <span className="whitespace-nowrap bg-[linear-gradient(transparent_12%,var(--color-primary-tint)_12%_92%,transparent_92%)] px-0.5">{children}</span>
);

/** A day is 10 wide and stretches with the page. A row is 20 high. */
const DAY = 10;
const ROW = 20;
const boxes = (row: MonthRow, mark: string) =>
  row.days.map((m, i) => (m === mark ? `M${i * DAY + 1} 3h${DAY - 2}v${ROW - 6}h${2 - DAY}z` : "")).join("");

/** Months down the side and days across the top, the way a class register is ruled. On your own, today's box is lit until it has a mark. */
function Register({ rows, own }: { rows: MonthRow[]; own: boolean }) {
  const total = rows.reduce((n, r) => n + r.total, 0);
  const today = rows[rows.length - 1];
  return (
    <table className="mt-5 w-full max-w-[640px] table-fixed border-collapse tnum">
      <caption className="sr-only">Days practised in each month</caption>
      <thead>
        <tr className="border-b border-hairline-strong text-xs leading-5 text-text-secondary">
          <th scope="col" className="w-9 sm:w-11">
            <span className="sr-only">Month</span>
          </th>
          <td aria-hidden>
            <span className="grid grid-cols-[repeat(31,minmax(0,1fr))]">
              {[1, 5, 10, 15, 20, 25, 30].map((d) => (
                <span key={d} style={{ gridColumnStart: d }} className="flex justify-center">
                  {d}
                </span>
              ))}
            </span>
          </td>
          <th scope="col" className="w-9 text-right font-medium sm:w-11">
            Days
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.month} className="border-b border-hairline">
            <th scope="row" className="text-left text-[13px] font-normal leading-5 text-text-secondary">
              {monthYear(row.month)?.slice(0, 3)}
            </th>
            <td aria-hidden className="p-0">
              <svg viewBox={`0 0 ${31 * DAY} ${ROW}`} preserveAspectRatio="none" shapeRendering="crispEdges" className="block h-5 w-full fill-none">
                {own && row === today && !row.days.at(-1) && <path className="fill-primary-tint" d={`M${(row.days.length - 1) * DAY} 0h${DAY}v${ROW}h${-DAY}z`} />}
                {[false, true].map((fifth) => (
                  <path
                    key={String(fifth)}
                    className={fifth ? "stroke-hairline-strong" : "stroke-hairline"}
                    vectorEffect="non-scaling-stroke"
                    d={Array.from({ length: row.days.length - row.before + 1 }, (_, i) => row.before + i)
                      .filter((d) => (d % 5 === 0) === fifth)
                      .map((d) => `M${d * DAY} 0V${ROW}`)
                      .join("")}
                  />
                ))}
                <path className="fill-text-primary" d={boxes(row, "checked")} />
                <path className="stroke-text-primary" strokeWidth={1.5} vectorEffect="non-scaling-stroke" d={boxes(row, "own")} />
              </svg>
            </td>
            <td className="text-right text-[13px] leading-5 text-text-primary">{row.total || <span className="sr-only">0</span>}</td>
          </tr>
        ))}
      </tbody>
      {rows.length > 1 && (
        <tfoot>
          <tr>
            <th scope="row" colSpan={2} className="pt-1 text-right text-[13px] font-normal leading-6 text-text-secondary">
              Total
            </th>
            <td className="pt-1 text-right">
              <span className="inline-block border-b-[3px] border-double border-text-primary text-[15px] font-semibold leading-6 text-text-primary">{num(total)}</span>
            </td>
          </tr>
        </tfoot>
      )}
    </table>
  );
}

function Solved({ list, leetcode, own, onlyYou }: { list: SiteCount[]; leetcode: ProfileView["leetcode"]; own: boolean; onlyYou: boolean }) {
  const read = list.filter((s) => !s.waiting);
  const total = statsTotal;
  const sum = (key: "easy" | "medium" | "hard" | "unrated") => read.reduce((n, s) => n + s[key], 0);
  const all = { easy: sum("easy"), medium: sum("medium"), hard: sum("hard"), unrated: sum("unrated") };
  const cell = "py-2.5 pl-2 text-right text-[15px] leading-6";
  // A row of noughts beside 117 solved would be wrong: the site just doesn't say.
  const silent = (s: typeof all) => s.unrated > 0 && s.unrated === total(s);
  const levels = (s: typeof all) => [s.easy, s.medium, s.hard].map((n, i) => <td key={i} className={cn(cell, n ? "text-text-primary" : "text-text-tertiary")}>{!silent(s) && num(n)}</td>);
  const noLevels = read.filter((s) => s.site !== "leetcode" && siteInfo(s.site).counted && s.unrated > 0).map((s) => siteName(s.site));

  return (
    <section aria-labelledby="solved-h">
      <SheetHeading id="solved-h" title="Questions solved" note={onlyYou && ONLY_YOU} />
      {all.easy + all.medium + all.hard > 0 && (
        <div aria-hidden className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full">
          {[all.easy, all.medium, all.hard].map((n, i) => n > 0 && <span key={i} className={LEVEL_FILL[i]} style={{ flexGrow: n }} />)}
        </div>
      )}
      {read.length > 0 && (
        <table className="mt-3 w-full tnum">
          <thead>
            <tr className="border-b border-hairline-strong">
              <th scope="col">
                <span className="sr-only">Site</span>
              </th>
              {["Easy", "Medium", "Hard", "Total"].map((label, i) => (
                <th key={label} scope="col" className={cn(head, "whitespace-nowrap pl-2 align-bottom")}>
                  {LEVEL_FILL[i] && <span aria-hidden className={cn("mb-1 ml-auto block h-2 w-2 rounded-full", LEVEL_FILL[i])} />}
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {read.map((s) => (
              <tr key={s.site} className="border-b border-hairline">
                <th scope="row" className="py-2.5 text-left text-[15px] font-normal leading-6 text-text-primary">
                  {siteName(s.site)}
                </th>
                {levels(s)}
                <td className={cn(cell, "font-semibold text-text-primary")}>{num(total(s))}</td>
              </tr>
            ))}
          </tbody>
          {read.length > 1 && (
            <tfoot>
              <tr>
                <th scope="row" className="py-2.5 text-left text-[15px] font-normal leading-6 text-text-secondary">
                  All
                </th>
                {levels(all)}
                <td className={cn(cell, "font-semibold text-text-primary")}>
                  <span className="border-b-[3px] border-double border-text-primary">{num(total(all))}</span>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      )}
      <div className={cn(small, "mt-2 space-y-2 text-pretty empty:hidden")}>
        {list
          .filter((s) => s.waiting)
          .map((s) => (
            <p key={s.site}>
              Still reading {own ? "your " : ""}solves from {siteName(s.site)}.
            </p>
          ))}
        {read
          .filter((s) => s.unrated > 0 && !noLevels.includes(siteName(s.site)))
          .map((s) => (
            <p key={s.site}>
              {num(s.unrated)} of the {siteName(s.site)} ones {s.unrated === 1 ? "has" : "have"} no level yet.
            </p>
          ))}
        {noLevels.length > 0 && (
          <p>
            {new Intl.ListFormat("en").format(noLevels)} {noLevels.length === 1 ? "doesn't" : "don't"} say how hard each one was.
          </p>
        )}
        {own && leetcode === "prove" && (
          <div>
            <p>Your LeetCode numbers show up after you prove the name is yours.</p>
            <Link href="/settings#leetcode" className={profileLink}>
              Prove it
            </Link>
          </div>
        )}
        {own && list.length === 0 && leetcode === "none" && <p>We count only what the sites you connect show us. None that counts coding questions is connected yet.</p>}
      </div>
    </section>
  );
}

/** The bar above the table: how much of it was easy, medium and hard. */
const LEVEL_FILL = ["bg-[#a7a9ae]", "bg-[#6b7080]", "bg-text-primary"];

function Badges({ list, onlyYou }: { list: ProfileView["badges"]; onlyYou: boolean }) {
  return (
    <section aria-labelledby="badges-h">
      <SheetHeading id="badges-h" title="Badges" note={onlyYou && ONLY_YOU} />
      <ul className="mt-3 grid grid-cols-3 gap-x-3 gap-y-4">
        {list.slice(0, 9).map((b, i) => (
          <li key={i} className="flex flex-col items-center gap-1.5 text-center text-[13px] leading-[18px] text-text-primary">
            {/* eslint-disable-next-line @next/next/no-img-element -- the site's own small picture, shown as it is */}
            {b.icon && <img src={b.icon} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-14 w-14 object-contain" />}
            {b.count && <span className="flex h-14 items-center font-display text-[28px] font-semibold tracking-[-0.015em] tnum">{num(b.count)}</span>}
            {b.stars && (
              <span role="img" aria-label={`${b.stars} star${b.stars === 1 ? "" : "s"}`} className="flex h-14 flex-wrap content-center justify-center gap-0.5">
                {Array.from({ length: b.stars }, (_, n) => (
                  <Star key={n} className="h-[18px] w-[18px] fill-primary text-text-primary" strokeWidth={1.25} aria-hidden />
                ))}
              </span>
            )}
            <span>
              {b.name}
              <span className="block text-text-secondary">{siteName(b.site)}</span>
            </span>
          </li>
        ))}
      </ul>
      {list.length > 9 && <p className={cn(small, "mt-2")}>And {num(list.length - 9)} more.</p>}
    </section>
  );
}

function Contests({ view, onlyYou }: { view: ProfileView; onlyYou: boolean }) {
  return (
    <section aria-labelledby="contests-h" className={cn(sheetPad, "min-w-0")}>
      <SheetHeading id="contests-h" title="Contests" note={[view.history.length > 1 && "Each site rates on its own scale.", onlyYou && ONLY_YOU].filter(Boolean).join(" ")} />
      <div className={cn("mt-5 grid gap-x-10 gap-y-8", view.history.length > 1 && "lg:grid-cols-2")}>
        {view.history.map((h) => (
          <div key={h.site} className="min-w-0">
            <RatingGraph site={siteName(h.site)} results={h.results} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Ratings({ list, onlyYou }: { list: NonNullable<ProfileRecord["ratings"]>; onlyYou: boolean }) {
  return (
    <section aria-labelledby="ratings-h">
      <SheetHeading id="ratings-h" title="Contest ratings" note={onlyYou && list.length > 0 && ONLY_YOU} />
      {list.length === 0 ? (
        <p className={cn(small, "mt-1")}>None yet. You get one after your first contest on a connected site.</p>
      ) : (
        <dl className={cn(ruled, "mt-3 tnum")}>
          {list.map((r) => (
            <div key={r.site} className="flex items-baseline justify-between gap-4 py-2.5 text-[15px] leading-6">
              <dt className="text-text-primary">{siteName(r.site)}</dt>
              <dd className="text-right">
                {r.best !== null && r.best > r.rating && <span className="mr-3 text-text-secondary">best {r.best}</span>}
                <span className="font-semibold text-text-primary">{r.rating}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

const profileUrl = (site: RecordSite, handle: string) =>
  site === "leetcode" ? `https://leetcode.com/u/${encodeURIComponent(handle)}/` : CONNECT_SITES[site].profile(encodeURIComponent(handle));

function Accounts({ list, own, addGitHub, onlyYou }: { list: NonNullable<ProfileRecord["sites"]>; own: boolean; addGitHub: boolean; onlyYou: boolean }) {
  return (
    <section aria-labelledby="accounts-h">
      <SheetHeading id="accounts-h" title="Accounts" note={onlyYou && list.length > 0 && ONLY_YOU} />
      <ul className={cn(ruled, "mt-3 empty:hidden")}>
        {list.map((a) => (
          <li key={a.site} className="flex items-center justify-between gap-4 text-[15px] leading-6">
            <span className="text-text-primary">{siteName(a.site)}</span>
            <a
              href={profileUrl(a.site, a.handle)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${a.handle} on ${siteName(a.site)}`}
              className="inline-flex min-h-[44px] min-w-0 items-center gap-1.5 font-semibold text-pattern underline-offset-[3px] hover:underline"
            >
              <span className="truncate">{a.handle}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      {own && (addGitHub || list.length <= Object.keys(CONNECT_SITES).length) && (
        <Link href="/settings?tab=practice#sites" className={cn(profileLink, "md:mt-3")}>
          {addGitHub ? "Add GitHub and other sites" : "Add another site"}
        </Link>
      )}
    </section>
  );
}

/** Enough to see what they practise most. */
const TOP = 10;

function Patterns({ view, chapters, own, onlyYou }: { view: ProfileView; chapters: PatternChapter[]; own: boolean; onlyYou: boolean }) {
  const count = (list: PatternChapter[]) => list.reduce((n, c) => n + c.patterns.length, 0);
  const started = chapters.reduce((n, c) => n + c.started, 0);
  // Others aren't shown an empty list.
  const listed = own || started > 0;
  return (
    <section aria-labelledby={view.topics ? "topics-h" : "patterns-h"} className={cn(sheetPad, "min-w-0")}>
      {view.topics && (
        <div className={cn(listed && "mb-8")}>
          <SheetHeading id="topics-h" title="Topics" note={["From LeetCode. A question can be in more than one.", onlyYou && ONLY_YOU].filter(Boolean).join(" ")} />
          <div className="mt-4">
            <Bars list={view.topics.slice(0, TOP).map((t) => ({ name: t.name, value: t.solved }))} />
          </div>
          {view.topics.length > TOP && (
            <details className="group mt-2.5">
              <summary className={cn(profileLink, "cursor-pointer list-none group-open:hidden [&::-webkit-details-marker]:hidden")}>Show all {view.topics.length}</summary>
              <Bars list={view.topics.slice(TOP).map((t) => ({ name: t.name, value: t.solved }))} most={view.topics[0].solved} />
            </details>
          )}
        </div>
      )}
      {listed && (
        <>
          <SheetHeading
            id="patterns-h"
            title="Patterns"
            note={[
              started ? `${started} of ${count(chapters)} started.` : `Most questions use one of ${count(chapters)} patterns. The ones in your solves are counted here.`,
              started && view.leetcode !== "none" && "Counted from the solves we have seen, so older ones may be missing.",
              onlyYou && ONLY_YOU,
            ]
              .filter(Boolean)
              .join(" ")}
          />
          {view.partial && <p className={cn(small, "mt-2")}>Some questions couldn&apos;t be loaded, so these counts may be low.</p>}
          <ul className={cn(ruled, "mt-4")}>
            {chapters
              .filter((c) => own || c.started > 0)
              .map((c) => (
                <li key={c.title}>
                  <details className="group">
                    <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-3 py-2 text-[15px] leading-5 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1 text-text-primary">{c.title}</span>
                      <span className="whitespace-nowrap text-text-secondary tnum">
                        {started ? `${c.started} of ${c.patterns.length}` : many(c.patterns.length, "pattern")}
                        {started > 0 && <span className="sr-only"> started</span>}
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-text-secondary transition-transform group-open:rotate-180 motion-reduce:transition-none" strokeWidth={1.75} aria-hidden />
                    </summary>
                    <ul className="pb-2">
                      {c.patterns.map((p) => (
                        <li key={p.slug} className="flex items-center justify-between gap-4 pl-4 text-[15px] leading-6">
                          <Link href={`/practice/patterns/${p.slug}`} className={cn(profileLink, "md:min-h-[32px]")}>
                            {p.name}
                          </Link>
                          <span className="whitespace-nowrap text-text-secondary tnum">{p.solved ? `${num(p.solved)} solved` : "not yet"}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ))}
          </ul>
        </>
      )}
    </section>
  );
}
