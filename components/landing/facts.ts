// Read while the page is built. Every number in the index comes from here.
import { COMPANIES } from "@/content/companies";
import { questionIndex } from "@/lib/data/questions.server";
import { SITES, TOPICS, type Site } from "@/lib/questions";

export interface BookIndex {
  total: number;
  /** The question sites, the largest first. One we couldn't read is left out. */
  sites: string[];
  letters: { letter: string; entries: { name: string; note: string }[] }[];
}

/** Topics with how many questions each has, and companies with what their test is called, from A to Z. */
export async function bookIndex(): Promise<BookIndex> {
  const { rows } = await questionIndex();
  const count = (keep: (r: (typeof rows)[number]) => boolean) => rows.reduce((n, r) => n + (keep(r) ? 1 : 0), 0);
  const entries = [
    ...TOPICS.map((t) => ({ name: t.name, questions: count((r) => r.topics.includes(t.id)) }))
      .filter((t) => t.questions)
      // "1D Dynamic Programming" is looked for under D.
      .map((t) => ({ name: t.name.replace(/^(\dD) (.+)$/, "$2 ($1)"), note: t.questions.toLocaleString("en-IN") })),
    ...COMPANIES.map(({ name, test }) => ({ name, note: test.startsWith(`${name} `) ? test.slice(name.length + 1) : test })),
  ].sort((a, b) => a.name.localeCompare(b.name, "en"));

  const letters = new Map<string, BookIndex["letters"][number]>();
  for (const entry of entries) {
    const letter = entry.name[0].toUpperCase();
    letters.set(letter, { letter, entries: [...(letters.get(letter)?.entries ?? []), entry] });
  }
  return {
    total: rows.length,
    sites: (Object.keys(SITES) as Site[])
      .map((site) => ({ name: SITES[site], questions: count((r) => r.site === site) }))
      .filter((s) => s.questions)
      .sort((a, b) => b.questions - a.questions)
      .map((s) => s.name),
    letters: [...letters.values()],
  };
}
