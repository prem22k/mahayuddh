// Read while the page is built. Every number on the landing page comes from here.
import { COMPANIES } from "@/content/companies";
import { ROADMAP_PARTS } from "@/content/primers/roadmap";
import { questionIndex } from "@/lib/data/questions.server";
import { courses } from "@/lib/learn";
import { sqlEntries } from "@/lib/practice";
import { SITES, TOPICS, type Site } from "@/lib/questions";

export interface BookFacts {
  /** The contents page: the three courses, part by part. */
  courses: { slug: string; title: string; lessons: number; parts: { title: string; lessons: { title: string; href: string }[] }[] }[];
  /** Every pattern in the order it is learned. */
  patterns: { part: string; names: string[] }[];
  /** SQL questions with hints of our own. */
  sqlQuestions: number;
  /** The whole question library, the largest site first. A site we couldn't read is left out. */
  library: { total: number; sites: { site: Site; name: string; questions: number }[]; topics: { id: string; name: string; questions: number }[] };
  companies: { slug: string; name: string; test: string }[];
}

export async function bookFacts(): Promise<BookFacts> {
  const { rows } = await questionIndex();
  const count = (keep: (r: (typeof rows)[number]) => boolean) => rows.reduce((n, r) => n + (keep(r) ? 1 : 0), 0);
  return {
    courses: courses().map((c) => ({
      slug: c.slug,
      title: c.title,
      lessons: c.parts.reduce((n, p) => n + p.lessons.length, 0),
      parts: c.parts.map((p) => ({ title: p.title, lessons: p.lessons.map((l) => ({ title: l.title, href: c.slug === "patterns" ? `/primers/${l.slug}` : `/learn/${c.slug}/${l.slug}` })) })),
    })),
    patterns: ROADMAP_PARTS.map((p) => ({ part: p.title, names: p.patterns.map((x) => x.pattern) })),
    sqlQuestions: sqlEntries().reduce((n, g) => n + g.questions.length, 0),
    library: {
      total: rows.length,
      sites: (Object.keys(SITES) as Site[])
        .map((site) => ({ site, name: SITES[site], questions: count((r) => r.site === site) }))
        .filter((s) => s.questions)
        .sort((a, b) => b.questions - a.questions),
      topics: TOPICS.map((t) => ({ id: t.id, name: t.name, questions: count((r) => r.topics.includes(t.id)) })).filter((t) => t.questions),
    },
    companies: COMPANIES.map(({ slug, name, test }) => ({ slug, name, test })),
  };
}
