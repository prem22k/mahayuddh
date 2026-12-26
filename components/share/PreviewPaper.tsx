import { ImageResponse } from "next/og";
import { MARK_SHAPES } from "@/components/landing/Brand";
import { pictureFonts } from "@/lib/pictureFonts";
import { siteHost } from "@/lib/siteUrl";

/** The sentence on a link preview: strings are printed, `pen` is what was filled in by hand. */
export type Sentence = (string | { pen: string })[];

const SIZE = { width: 1200, height: 630 };
const PEN = "#2b4bb8";
const INK = "#1f2533";

/** The ruling. Everything sits on it. */
const LINE = 54;
const HEAD = 108;
const LEFT = 150;
const ROOM = SIZE.width - LEFT - 70;

/** A headline is kept word for word; its counts are the part written by hand. */
export const penNumbers = (text: string): Sentence => text.split(/(\d+)/).map((t, i) => (i % 2 ? { pen: t } : t));

const graphemes = (s: string) => Array.from(new Intl.Segmenter().segment(s), (g) => g.segment);

/** Cuts a long name, never through the middle of a letter or an emoji. */
export function cut(s: string, max: number): string {
  const g = graphemes(s);
  return g.length > max ? `${g.slice(0, max - 1).join("").trimEnd()}…` : s;
}

/** next/og can't join the letters of scripts like Hindi or Telugu, and a misspelt name is worse than none. */
export const legible = (name: string | null | undefined) => (name && !/[^\P{L}\p{Script=Latin}]/u.test(name) ? name : null);

const curly = (text: string) => text.replaceAll("'", "\u2019");

// shortcut: widths in ems are guessed by kind of letter, on the wide side; read the font's own widths if a line ever overflows.
const em = (g: string) =>
  g > "\u024f" && g !== "…" && g !== "—" ? 1.05 : /[MW@m—%]/.test(g) ? 0.98 : /[ijlI.,:;'!| ]/.test(g) ? 0.32 : /[A-Z0-9w…_]/.test(g) ? 0.72 : 0.56;
const ems = (s: string) => graphemes(s).reduce((n, g) => n + em(g), 0);

type Run = { text: string; pen: boolean };
type Word = Run[];
const width = (w: Word) => w.reduce((n, r) => n + ems(r.text), 0);

/** Words keep their punctuation: "min" in pen and the "." after it never part. */
function words(sentence: Sentence): Word[] {
  const out: Word[] = [[]];
  for (const part of sentence) {
    const pen = typeof part !== "string";
    curly(typeof part === "string" ? part : part.pen).split(/\s+/).forEach((text, i) => {
      if (i) out.push([]);
      if (text) out[out.length - 1].push({ text, pen });
    });
  }
  return out.filter((w) => w.length);
}

/** Keeps a short filled-in phrase ("Two Sum", "12 min") on one line. */
function hold(list: Word[], max: number): Word[] {
  const out: Word[] = [];
  for (const word of list) {
    const last = out[out.length - 1];
    if (last?.[last.length - 1].pen && word[0].pen && width(last) + em(" ") + width(word) <= max * 0.7) {
      out[out.length - 1] = [...last, { ...word[0], text: ` ${word[0].text}` }, ...word.slice(1)];
    } else out.push(word);
  }
  return out;
}

function wrap(list: Word[], max: number): Word[][] {
  const lines: Word[][] = [];
  let used = 0;
  for (const word of list) {
    const w = width(word);
    if (lines.length && used + em(" ") + w <= max) {
      lines[lines.length - 1].push(word);
      used += em(" ") + w;
    } else {
      lines.push([word]);
      used = w;
    }
  }
  return lines;
}

/** Cuts a word that is wider than the page, keeping its punctuation. */
function trim(word: Word, max: number): Word {
  if (width(word) <= max) return word;
  let room = max - em("…");
  return word.flatMap((run) => {
    if (room <= 0) return [];
    let text = "";
    for (const g of graphemes(run.text)) {
      if ((room -= em(g)) < 0) return [{ ...run, text: `${text}…` }];
      text += g;
    }
    return [{ ...run, text }];
  });
}

/** The largest size at which the sentence fits three lines; past the smallest, it is cut with "…". */
export function fit(sentence: Sentence): { size: number; lines: Word[][] } {
  const list = words(sentence);
  for (const size of [76, 66, 56]) {
    const lines = wrap(hold(list, ROOM / size), ROOM / size);
    if (lines.length <= 3 && list.every((w) => width(w) <= ROOM / size)) return { size, lines };
  }
  const size = 56;
  const max = ROOM / size;
  const lines = wrap(list.map((w) => trim(w, max)), max);
  if (lines.length > 3) {
    const last = lines[2];
    while (last.length > 1 && width(last.flat()) + (last.length - 1) * em(" ") + em("…") > max) last.pop();
    last[last.length - 1] = trim([...last[last.length - 1], { text: "…", pen: false }], max);
  }
  return { size, lines: lines.slice(0, 3) };
}

/** Neighbouring words in the same hand become one run, so the underline is unbroken. */
function runs(line: Word[]): Run[] {
  const out: Run[] = [];
  line.forEach((word, i) => {
    word.forEach((run, j) => {
      const last = out[out.length - 1];
      let space = i && !j ? " " : "";
      if (space && last.pen !== run.pen) {
        // The gap between print and pen is printed, and stays off the underline.
        if (last.pen) out.push({ text: space, pen: false });
        else last.text += space;
        space = "";
      }
      const tail = out[out.length - 1];
      if (tail && tail.pen === run.pen) tail.text += space + run.text;
      else out.push({ ...run });
    });
  });
  return out;
}

const paper = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE.width}" height="${SIZE.height}">` +
    Array.from({ length: Math.ceil((SIZE.height - HEAD) / LINE) }, (_, i) => `<path d="M0 ${HEAD + i * LINE}H${SIZE.width}" stroke="${PEN}" stroke-opacity="${i ? 0.17 : 0.4}" stroke-width="2"/>`).join("") +
    `<path d="M${LEFT - 32} 0V${SIZE.height}" stroke="#b3293a" stroke-opacity=".4" stroke-width="2.5"/></svg>`
)}`;

/** One page of the notebook with one sentence on it: the link preview of a shared page. */
export async function previewPaper(sentence: Sentence, note: string) {
  const { size, lines } = fit(sentence);
  // A line box is two rules tall; these put each baseline on a rule.
  const baseline = LINE + Math.round(size * 0.4345);
  const top = HEAD + (lines.length === 1 ? 5 : 3) * LINE - baseline;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#fbfaf7", fontFamily: "Sans", color: INK }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={SIZE.width} height={SIZE.height} src={paper} style={{ position: "absolute", left: 0, top: 0 }} />

        <div style={{ position: "absolute", left: LEFT, right: 70, top: 30, height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 32, color: "#585f6e" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Book", fontSize: 40, letterSpacing: -0.8, color: INK }}>
            <svg width="46" height="46" viewBox="0 0 64 64">
              {MARK_SHAPES}
            </svg>
            Mahayuddh
          </div>
          <div style={{ display: "flex" }}>{siteHost()}</div>
        </div>

        <div style={{ position: "absolute", left: LEFT, top, display: "flex", flexDirection: "column", fontFamily: "Book", fontSize: size, lineHeight: `${LINE * 2}px`, letterSpacing: -0.4 }}>
          {lines.map((line, i) => (
            <div key={i} style={{ display: "flex", height: LINE * 2 }}>
              {runs(line).map((run, j) => (
                <span key={j} style={run.pen ? { fontFamily: "Pen", color: PEN, whiteSpace: "pre", height: baseline + 14, borderBottom: `4px solid ${INK}` } : { whiteSpace: "pre" }}>
                  {run.text}
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* 40px tall with its baseline on the last rule. */}
        <div style={{ position: "absolute", left: LEFT, top: HEAD + 9 * LINE - 31, width: ROOM, height: 40, display: "block", fontSize: 34, lineHeight: "40px", color: "#474e5e", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {curly(note)}
        </div>
      </div>
    ),
    { ...SIZE, fonts: await pictureFonts() }
  );
}
