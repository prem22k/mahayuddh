type LessonPart = { top: number; bottom: number; held: boolean };

/**
 * The part of a lesson the reader is at, for the table that follows them: the one they pressed or are typing
 * in, else the last one to come up past `line`. Null when no part is showing below `edge`, so the table can get out of the way.
 */
export function partAt<T extends LessonPart>(parts: T[], edge: number, line: number): T | null {
  return parts.find((p) => p.held) ?? parts.filter((p) => p.bottom > edge && p.top < line).at(-1) ?? null;
}
