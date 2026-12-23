export interface Signs {
  /** What they told us at setup or on Home. */
  start: string | null;
  solvedAny: boolean;
  linkedLeetCode: boolean;
  /** Lessons of "Code from zero" they've finished. */
  lessonsRead: number;
  finishedBasics: boolean;
}

/** Is this someone who can't write code yet? What they say counts before what we can guess. */
export function newCoder(s: Signs): "yes" | "no" | "unsure" {
  if (s.finishedBasics || s.start === "coder" || s.start === "solver") return "no";
  if (s.start === "zero") return "yes";
  if (s.solvedAny || s.linkedLeetCode) return "no";
  // Reading a single lesson out of curiosity doesn't make someone a beginner.
  return s.lessonsRead >= 2 ? "yes" : "unsure";
}
