/** Text on pictures drawn by next/og, which can't measure it for us or join every script's letters. */

export const graphemes = (s: string) => Array.from(new Intl.Segmenter().segment(s), (g) => g.segment);

/** Cuts a long name, never through the middle of a letter or an emoji. */
export function cut(s: string, max: number): string {
  const g = graphemes(s);
  return g.length > max ? `${g.slice(0, max - 1).join("").trimEnd()}…` : s;
}

/** next/og can't join the letters of scripts like Hindi or Telugu, and a misspelt name is worse than none. */
export const legible = (name: string | null | undefined) => (name && !/[^\P{L}\p{Script=Latin}]/u.test(name) ? name : null);

// shortcut: widths in ems are guessed by kind of letter, on the wide side; read the font's own widths if a line ever overflows.
export const em = (g: string) =>
  g > "\u024f" && g !== "…" && g !== "—" ? 1.05 : /[MW@m—%]/.test(g) ? 0.98 : /[ijlI.,:;'!| ]/.test(g) ? 0.32 : /[A-Z0-9w…_]/.test(g) ? 0.72 : 0.56;
export const ems = (s: string) => graphemes(s).reduce((n, g) => n + em(g), 0);

/** Cuts text to a width in ems, ending in "…". */
export function shorten(s: string, max: number): string {
  if (ems(s) <= max) return s;
  let room = max - em("…");
  let text = "";
  for (const g of graphemes(s)) {
    if ((room -= em(g)) < 0) break;
    text += g;
  }
  return `${text.trimEnd()}…`;
}
