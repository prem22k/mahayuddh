import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CompanyLogo } from "@/components/companies/CompanyLogo";
import { CompanySet } from "@/components/companies/CompanySet";
import { Crumbs } from "@/components/learn/Crumbs";
import { ruled, sheetCls } from "@/components/ui/Paper";
import { CHECKED, COMPANIES, companyBySlug, type Company } from "@/content/companies";
import TITLES from "@/content/practice/titles.json";
import { LEGAL } from "@/lib/legal";
import { leetcodeRow, topicById } from "@/lib/questions";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => COMPANIES.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const c = companyBySlug((await params).slug);
  return c ? { title: `${c.name} hiring test | Mahayuddh`, description: `${c.test}: rounds, timings and what to practise. ${c.summary}` } : {};
}

const titles = TITLES as unknown as Record<string, [number, string, string]>;
const rowsFor = (slugs: string[]) =>
  slugs.map((slug) => {
    const [number, title, difficulty] = titles[slug];
    return leetcodeRow({ title_slug: slug, title, difficulty, question_id: String(number), topics: [] });
  });

const checkedOn = new Date(CHECKED).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const link = "font-semibold text-pattern underline-offset-[3px] hover:underline";
const part = "border-t border-hairline-strong px-4 py-7 sm:px-8 md:px-12";
const topicHref = (id: string) =>
  id === "sql" ? "/practice/sql" : topicById.get(id)?.pattern ? `/practice/patterns/${id}` : `/practice/all?topic=${id}`;

/** "tcs.com, official" for each place a fact came from. */
function From({ c, ids }: { c: Company; ids: string[] }) {
  return (
    <p className="mt-1 flex flex-wrap gap-x-4 text-[13px] leading-5">
      {ids.map((id) => (
        <a
          key={id}
          href={c.sources[id].url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center text-pattern underline-offset-[3px] hover:underline md:min-h-0"
        >
          {new URL(c.sources[id].url).hostname.replace(/^www\./, "")}, {c.sources[id].kind}
        </a>
      ))}
    </p>
  );
}

export default async function CompanyPage({ params }: Params) {
  const c = companyBySlug((await params).slug);
  if (!c) notFound();
  const sources = Object.values(c.sources).sort((a, b) => a.kind.localeCompare(b.kind));
  const fromZero = c.coding?.languages.some((l) => ["C++", "Java", "Python"].includes(l));

  return (
    <article className="mx-auto flex max-w-[776px] flex-col gap-3">
      <Crumbs trail={[["Company tests", "/companies"]]} />
      <div className={`${sheetCls} overflow-hidden`}>
        <header className="px-4 py-7 text-center sm:px-8 md:px-12">
          <h1 className="flex flex-col items-center gap-4 text-balance font-display text-[26px] font-semibold leading-[1.2] tracking-[-0.015em] text-text-primary sm:text-[30px]">
            <CompanyLogo slug={c.slug} name={c.name} scale={1.5} />
            {c.test}
          </h1>
          <p className="mt-5 flex justify-between gap-4 border-y border-hairline-strong py-2 text-sm font-semibold leading-5 text-text-primary tnum">
            <span className="text-left">Time: {c.time?.text ?? "not published"}</span>
            <span className="text-right">{c.rounds.length} rounds</span>
          </p>
          <p className="mt-4 text-[15px] leading-6 text-text-secondary">{c.summary}</p>
        </header>

        {c.rounds.map((r, i) => (
          <section key={r.name} className={part}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h2 className="type-title text-text-primary">
                Part {String.fromCharCode(65 + i)}: {r.name}
              </h2>
              <p className="text-sm leading-5 text-text-secondary tnum">{[r.questions, r.minutes].filter(Boolean).join(", ")}</p>
            </div>
            <p className="mt-2 max-w-[62ch] text-base leading-[26px] text-text-primary">{r.what}</p>
            <From c={c} ids={r.source} />
          </section>
        ))}

        {c.coding && (
          <section aria-labelledby="coding-h" className={part}>
            <h2 id="coding-h" className="type-title text-text-primary">
              The coding part
            </h2>
            <dl className={`mt-3 ${ruled}`}>
              {(
                [
                  ...(c.coding.only ? [["Who takes it", c.coding.only]] : []),
                  ["How many", c.coding.questions],
                  ["How long", c.coding.minutes],
                  ["How hard", c.coding.level],
                  ["Languages", c.coding.languages.join(", ")],
                ] as [string, string | undefined][]
              ).map(([term, value]) => (
                <div key={term} className="grid grid-cols-[112px_minmax(0,1fr)] gap-3 py-2 text-[15px] leading-6">
                  <dt className="text-text-secondary">{term}</dt>
                  <dd className="text-text-primary tnum">{value || "We couldn't find this."}</dd>
                </div>
              ))}
            </dl>
            <From c={c} ids={c.coding.source} />
            {fromZero && (
              <p className="mt-2 text-[15px] leading-6 text-text-secondary">
                New to these languages?{" "}
                <Link href="/learn/basics" className={`${link} inline-flex min-h-[44px] items-center`}>
                  Start from zero
                </Link>
              </p>
            )}
          </section>
        )}

        <section aria-labelledby="practise-h" className={part}>
          <h2 id="practise-h" className="type-title text-text-primary">
            What to practise
          </h2>
          <ul className={`mt-3 ${ruled}`}>
            {c.practise.map((p) => (
              <li key={p.topic} className="py-2">
                <Link href={topicHref(p.topic)} className={`${link} inline-flex min-h-[44px] items-center md:min-h-0`}>
                  {topicById.get(p.topic)?.name}
                </Link>
                <span className="text-[13px] leading-5 text-text-secondary">, {p.level}</span>
                <p className="text-[15px] leading-6 text-text-primary">{p.why}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="set-h" className={part}>
          <h2 id="set-h" className="type-title text-text-primary">
            A practice set
          </h2>
          <p className="mt-1 max-w-[62ch] text-[15px] leading-6 text-text-secondary">
            Picked by topic and level. Nobody outside the company knows what will be asked, and lists that say they do are guesses.
          </p>
          <CompanySet rows={rowsFor(c.set)} />
        </section>

        <section aria-labelledby="know-h" className={part}>
          <h2 id="know-h" className="type-title text-text-primary">
            Good to know
          </h2>
          <ul className={`mt-3 ${ruled}`}>
            {c.goodToKnow.map((g) => (
              <li key={g.text} className="py-3">
                <p className="max-w-[62ch] text-[15px] leading-6 text-text-primary">{g.text}</p>
                <From c={c} ids={g.source} />
              </li>
            ))}
            {c.unknown && (
              <li className="py-3">
                <p className="max-w-[62ch] text-[15px] leading-6 text-text-secondary">{c.unknown}</p>
              </li>
            )}
          </ul>
        </section>

        <section aria-labelledby="from-h" className={part}>
          <h2 id="from-h" className="type-title text-text-primary">
            Where this comes from
          </h2>
          <ul className={`mt-3 ${ruled}`}>
            {sources.map((s) => (
              <li key={s.url} className="py-1">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex min-h-[44px] items-center text-[15px] leading-6`}>
                  {s.title}
                </a>
                <span className="text-[13px] leading-5 text-text-secondary">, {s.kind}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[15px] leading-6 text-text-secondary">
            Checked {checkedOn}. The logo belongs to {c.name}, which doesn&apos;t run or approve this page. Seen something different?{" "}
            <a href={`mailto:${LEGAL.contactEmail}`} className={`${link} inline-flex min-h-[44px] items-center`}>
              Tell us
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
