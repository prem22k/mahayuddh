import TITLES from "@/content/practice/titles.json";
import { SQL_PRACTICE } from "@/content/learn/sql/practice";
import { HACKERRANK_SQL } from "@/content/learn/sql/hackerrank";
import { sql } from "@/content/learn/sql";
import type { LadderProblem, PatternGuide } from "@/content/primers/types";
import { ROADMAP, ROADMAP_PARTS } from "@/content/primers/roadmap";
import { chapterId, lessonHref, PATTERNS } from "@/lib/learnProgress";
import { hackerRankKey, hackerRankUrl } from "@/lib/platforms";
import type { LadderItem } from "@/lib/primerMastery";

interface LeetCodeQuestion {
  number: number;
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  hackerRank?: undefined;
}

/** Marked solved by hand: HackerRank gives us no way to see solves. */
export type HackerRankQuestion = Omit<LeetCodeQuestion, "number" | "hackerRank"> & { hackerRank: string };

export type PracticeQuestion = LeetCodeQuestion | HackerRankQuestion;

/** Everything on one practice page: how the pattern works, then its questions. */
export interface PracticeSetDoc {
  kind: "patterns" | "sql";
  slug: string;
  title: string;
  part: string;
  guide: PatternGuide;
  groups: { title: string; questions: PracticeQuestion[] }[];
  lessons: { title: string; href: string }[];
}

/** A row on the Practice page that opens a set. */
export interface PracticeEntry {
  slug: string;
  title: string;
  blurb: string;
  questions: LadderItem[];
}

const TIERS = [
  ["warm-up", "Warm-up"],
  ["core", "Core questions"],
  ["stretch", "Harder ones"],
] as const;

// Content files are read while building: every page that calls these is static.
const primerOf = async (slug: string): Promise<{ ladder: LadderProblem[]; prerequisites: string[] }> => (await import(`@/content/primers/${slug}/primer.ts`)).primer;

const question = (slug: string): LeetCodeQuestion => {
  const [number, title, difficulty] = (TITLES as unknown as Record<string, [number, string, LeetCodeQuestion["difficulty"]]>)[slug];
  return { slug, number, title, difficulty };
};

export const practiceHref = (kind: "patterns" | "sql", slug: string) => `/practice/${kind}/${slug}`;

export const sqlGroupSlug = (title: string) => chapterId(title);

export async function patternEntries(): Promise<{ title: string; patterns: (PracticeEntry & { prerequisites: string[] })[] }[]> {
  return Promise.all(
    ROADMAP_PARTS.map(async (part) => ({
      title: part.title,
      patterns: await Promise.all(
        part.patterns.map(async (p) => {
          const primer = await primerOf(p.slug);
          return {
            slug: p.slug,
            title: p.pattern,
            blurb: p.blurb,
            questions: primer.ladder.map(({ slug, tier }) => ({ slug, tier })),
            prerequisites: primer.prerequisites,
          };
        })
      ),
    }))
  );
}

const onHackerRank = (group: string): HackerRankQuestion[] =>
  (HACKERRANK_SQL[group] ?? []).map(({ slug, title, difficulty }) => ({ slug: hackerRankKey(slug), title, difficulty, hackerRank: hackerRankUrl(slug) }));

export const sqlEntries = (): PracticeEntry[] =>
  SQL_PRACTICE.map((g) => {
    const slug = sqlGroupSlug(g.title);
    return { slug, title: g.title, blurb: g.note, questions: [...g.questions, ...onHackerRank(slug)].map((q) => ({ slug: q.slug })) };
  });

export async function getPatternSet(slug: string): Promise<PracticeSetDoc | null> {
  const entry = ROADMAP.find((p) => p.slug === slug);
  if (!entry) return null;
  const [primer, { guide }] = await Promise.all([primerOf(slug), import(`@/content/primers/${slug}/guide.ts`)]);
  return {
    kind: "patterns",
    slug,
    title: entry.pattern,
    part: ROADMAP_PARTS.find((p) => p.patterns.includes(entry))!.title,
    guide,
    groups: TIERS.map(([tier, title]) => ({ title, questions: primer.ladder.filter((l) => l.tier === tier).map((l) => question(l.slug)) })).filter(
      (g) => g.questions.length > 0
    ),
    lessons: [{ title: entry.pattern, href: lessonHref(PATTERNS, slug) }],
  };
}

export async function getSqlSet(slug: string): Promise<PracticeSetDoc | null> {
  const group = SQL_PRACTICE.find((g) => sqlGroupSlug(g.title) === slug);
  if (!group) return null;
  const { guide } = await import(`@/content/learn/sql/guides/${slug}.ts`);
  const part = sql.parts.find((p) => p.title === group.title);
  const byLevel: PracticeSetDoc["groups"] = (["Easy", "Medium", "Hard"] as const).map((d) => ({ title: d, questions: group.questions.filter((q) => q.difficulty === d) }));
  const moreGuides = Object.fromEntries((HACKERRANK_SQL[slug] ?? []).map((q) => [hackerRankKey(q.slug), q.guide]));
  return {
    kind: "sql",
    slug,
    title: group.title,
    part: "SQL",
    guide: { ...guide, questions: { ...guide.questions, ...moreGuides } },
    groups: [...byLevel, { title: "On HackerRank", questions: onHackerRank(slug) }].filter((g) => g.questions.length > 0),
    // The last group has no part of its own: it uses the whole course. None of its questions is about choosing a database.
    lessons: (part?.lessons ?? sql.parts[sql.parts.length - 1].lessons.filter((l) => l.slug !== "which-database")).map((l) => ({ title: l.title, href: lessonHref("sql", l.slug) })),
  };
}
