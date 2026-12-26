import { ems, shorten } from "@/lib/pictureText";
import type { Rewind } from "@/lib/rewind";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** "2026-06-09" as [2026, 6, 9]. */
export const parts = (key: string) => key.split("-").map(Number) as [number, number, number];
export const dayName = (key: string) => {
  const [, m, d] = parts(key);
  return `${d} ${MONTHS[m - 1]}`;
};
export const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
export const sayDays = (n: number) => many(n, "day");
/** "Priya, Arjun and Rahul" */
export const listed = (names: string[]) => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
export const spent = (sec: number) => {
  const min = Math.round(sec / 60);
  return min < 60 ? many(min, "minute") : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`;
};
/** Long names are written smaller, then cut short. */
export function fitted(text: string, width: number, size: number, least: number) {
  const fits = Math.min(size, width / ems(text));
  return fits >= least ? { text, size: fits } : { text: shorten(text, width / least), size: least };
}
/** The page is about one question; only call it the toughest when the story says so. */
export const questionLabel = (q: NonNullable<Rewind["question"]>) => (q.story.kind === "first" ? "First question" : "Toughest question");
