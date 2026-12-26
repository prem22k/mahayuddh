/** The words that go with a shared card, written for the person who posts it. The link follows them. */
import type { YearTitle } from "./yearTitle.ts";

/** "You solved 9 of your 12 questions." as they would say it: "I solved 9 of my 12 questions." */
export const inFirstPerson = (why: string) =>
  why
    .replace(/^You and one friend\b/, "A friend and I")
    .replace(/^You\b/, "I")
    .replace(/^Your\b/, "My")
    .replace(/\byour\b/g, "my")
    .replace(/\byou\b/g, "I");

export const bookCaption = (year: number, { title, why }: Pick<YearTitle, "title" | "why">) => `My ${year} is called “${title}”. ${inFirstPerson(why)} What would yours be called?`;

export const boardCaption = (year: number, { runs, counts }: { runs: number; counts: string }) =>
  `${runs.toLocaleString("en-IN")} not out: every ${counts.startsWith("day") ? "day I practised" : "question I solved"} in ${year} is a run. What's your score?`;

export const newsCaption = (year: number, { headline }: { headline: string }) => `My ${year} made the front page: “${headline}”. What would yours say?`;
