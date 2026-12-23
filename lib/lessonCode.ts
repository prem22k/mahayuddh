/** The part of a lesson snippet a reader sees: between the "code" and "checks" marker lines, or all of it. */
export function visibleCode(src: string): string {
  const start = src.search(/^\s*(\/\/|#) ---- code ----\s*$/m);
  const from = start < 0 ? 0 : src.indexOf("\n", start) + 1;
  const end = src.search(/^\s*(\/\/|#) ---- checks ----\s*$/m);
  return src.slice(from, end < 0 ? undefined : end).replace(/\s+$/, "") + "\n";
}

const LANG_TAG = /^\[((?:cpp|java|python)(?:, (?:cpp|java|python))*)\] /;

/**
 * Lesson text for one language. A paragraph, list item or note that starts with
 * a tag like "[python] " or "[cpp, java] " is only for readers of those languages:
 * null for anyone else, and the tag is removed.
 */
export function forLang(text: string, lang: string): string | null {
  const tag = LANG_TAG.exec(text);
  if (!tag) return text;
  return tag[1].split(", ").includes(lang) ? text.slice(tag[0].length) : null;
}
