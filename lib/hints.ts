import PLACES from "@/content/practice/places.json";
import { ROADMAP } from "@/content/primers/roadmap";

/** Where we teach a question: its hints, and the lesson that explains the idea. */
export interface Taught {
  /** The pattern, or the part of the SQL course. */
  title: string;
  hints: string;
  lesson: string;
}

const placeOf = new Map(Object.entries(PLACES).flatMap(([place, slugs]) => slugs.map((s) => [s, place] as const)));

/**
 * Null for a question we have no hints for. Trust this over a list's own
 * category: imported lists file 3Sum under "Linked List".
 */
export function taught(slug: string): Taught | null {
  const place = placeOf.get(slug.toLowerCase());
  if (!place) return null;
  const [kind, page] = place.split("/");
  const hints = `/practice/${place}#${slug.toLowerCase()}`;
  if (kind === "sql") return { title: page.charAt(0).toUpperCase() + page.slice(1).replace(/-/g, " "), hints, lesson: `/learn/sql#${page}` };
  return { title: ROADMAP.find((p) => p.slug === page)?.pattern ?? page, hints, lesson: `/primers/${page}` };
}
