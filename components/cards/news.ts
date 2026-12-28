import { graphemes } from "../../lib/pictureText.ts";
import type { NewsWords } from "../../lib/yearCards.ts";
import { fontOf, STORY, widthOf, write, type Cut } from "./letters.ts";

type Ctx = CanvasRenderingContext2D;
interface Art {
  /** `paper` is newsprint.jpg. */
  photos: Record<string, CanvasImageSource & { width: number; height: number }>;
  display: string;
  sans: string;
}

/** The edges of the print. The sheet itself runs from 59 to 1030 and from 176 to 1722. */
const LEFT = 100;
const RIGHT = 988;
const WIDE = RIGHT - LEFT;
const MIDDLE = (LEFT + RIGHT) / 2;
const GUTTER = 30;
/** Where the sheet in the photo was folded. */
const FOLD = { x: 542, y: 938.5 };

const canvasOf = (width: number, height: number): Ctx => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d")!;
};

/* ---------------------------------------------------------------- setting */

const cutsOf = ({ display, sans }: Art) =>
  ({
    title: { face: display, weight: 700, at: 72, track: 0.006 },
    headline: { face: display, weight: 900, at: 72, track: -0.035 },
    number: { face: display, weight: 800, at: 72, track: -0.03 },
    head: { face: display, weight: 700, at: 36, track: -0.01 },
    under: { face: display, weight: 500, at: 36, track: -0.005 },
    text: { face: display, weight: 400, at: 14 },
    label: { face: sans, weight: 600, at: 28 },
    note: { face: sans, weight: 400, at: 28 },
  }) satisfies Record<string, Cut>;

/** How wide words are, in ems. Each is measured once. */
function rulerFor(ctx: Ctx) {
  const known = new Map<string, number>();
  return (text: string, cut: Cut) => {
    const key = fontOf(cut) + text;
    let ems = known.get(key);
    if (ems === undefined) known.set(key, (ems = widthOf(ctx, text, 1, cut)));
    return ems;
  };
}
type Ruler = ReturnType<typeof rulerFor>;

/** What must stay on one line counts as one word: "10 pm", "2 June", "01 Matrix". */
const wordsOf = (text: string) => text.trim().replace(/(\d) (?=[ap]m\b|\p{Lu}\p{Ll})/gu, "$1\u00a0").split(/ +/);

/** As few lines as the width allows, and those about as long as each other. */
function breakText(ruler: Ruler, text: string, width: number, cut: Cut): string[] {
  const words = wordsOf(text);
  const space = ruler(" ", cut) + 2 * (cut.track ?? 0);
  const fill = (limit: number) => {
    const lines: string[] = [];
    let used = Infinity;
    for (const word of words) {
      const next = used + space + ruler(word, cut);
      if (next > limit) {
        lines.push(word);
        used = ruler(word, cut);
      } else {
        lines[lines.length - 1] += ` ${word}`;
        used = next;
      }
    }
    return lines;
  };
  const fewest = fill(width).length;
  let [low, high] = [width / 3, width];
  for (let i = 0; i < 10; i++) {
    const half = (low + high) / 2;
    if (fill(half).length > fewest) low = half;
    else high = half;
  }
  return fill(high);
}

/** Every way to set words in at most `most` lines. */
function breaksOf(words: string[], most: number): string[][] {
  if (!words.length) return [[]];
  const whole = [words.join(" ")];
  if (most === 1) return [whole];
  return [whole, ...words.slice(1).flatMap((_, i) => breaksOf(words.slice(i + 1), most - 1).map((rest) => [words.slice(0, i + 1).join(" "), ...rest]))];
}

/** "2,548," and "24-day" are numbers. A year isn't what a headline is about, and a name like prem22k is a name. */
const isNumber = (word: string) => /^\p{P}*\d[\d,.:]*(st|nd|rd|th|%|-\p{L}+)?\p{P}*$/u.test(word) && !/^20\d\d\p{P}*$/u.test(word);
const DANGLING = /(^|\s)(a|an|the|of|for|to|in|and|on|with|at|by|is)$/i;
const CAPS = 0.73;

interface Line {
  text: string;
  size: number;
  /** Where it starts, from the left edge of the print, and its baseline, from the top of the headline. */
  x: number;
  y: number;
  number: boolean;
}

/**
 * A headline set the way a paper sets its biggest: every line as wide as the
 * page, the number far larger than the words, and the lines as close as their
 * letters let them be. The number has a line to itself, or, when it is short,
 * stands beside the lines after it and is as tall as all of them.
 */
function setHeadline(ctx: Ctx, ruler: Ruler, text: string, room: number, cut: Cut): { lines: Line[]; tall: number } {
  const words = wordsOf(text);
  const at = words.findIndex(isNumber);
  const number = at < 0 ? "" : words[at];

  const letters = new Map<string, { wide: number; up: number; down: number }>();
  const letterOf = (c: string) => {
    let letter = letters.get(c);
    if (!letter) {
      ctx.font = fontOf(cut);
      const m = ctx.measureText(c);
      const [wide, up, down] = [m.width, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent].map((n) => n / cut.at);
      letters.set(c, (letter = { wide: wide + (cut.track ?? 0), up, down }));
    }
    return letter;
  };
  const shapes = new Map<string, { from: number; to: number; up: number; down: number }[]>();
  /** Where each letter of a line stands, and how far it reaches above and below, in ems. */
  const shapeOf = (line: string) => {
    let shape = shapes.get(line);
    if (!shape) {
      let to = 0;
      shape = graphemes(line).map((c) => {
        const { wide, up, down } = letterOf(c);
        return { from: to, to: (to += wide), up, down };
      });
      shapes.set(line, shape);
    }
    return shape;
  };
  const upOf = (line: string) => Math.max(...shapeOf(line).map((l) => l.up));
  const tallOf = (lines: Line[]) => Math.max(...lines.map((l) => l.y + l.size * Math.max(...shapeOf(l.text).map((s) => s.down))));
  const fit = (line: string, width = WIDE) => width / ruler(line, cut);
  /** As wide as it can be, unless that is far larger than `most`. A line that stops just short of the edge looks like a mistake. */
  const sizeOf = (line: string, most: number, width = WIDE) => (fit(line, width) > most * 1.18 ? most : fit(line, width));

  /** From one baseline to the next, so that no two letters come closer than 15. */
  const dropOf = (above: Line, below: Line) => {
    let drop = 0;
    for (const p of shapeOf(above.text))
      for (const q of shapeOf(below.text))
        if (above.x + p.from * above.size < below.x + q.to * below.size + 10 && below.x + q.from * below.size < above.x + p.to * above.size + 10)
          drop = Math.max(drop, p.down * above.size + q.up * below.size + 15);
    return drop;
  };
  /** One line under another. Between lines of words the space is the same everywhere: the most that any two of them need. */
  const stack = (lines: Line[]) => {
    const drops = lines.slice(1).map((below, i) => dropOf(lines[i], below));
    const plain = drops.map((_, i) => !lines[i].number && !lines[i + 1].number);
    const air = Math.max(...drops.map((drop, i) => (plain[i] ? drop - CAPS * lines[i + 1].size : 0)));
    lines[0].y = upOf(lines[0].text) * lines[0].size;
    drops.forEach((drop, i) => (lines[i + 1].y = lines[i].y + (plain[i] ? air + CAPS * lines[i + 1].size : drop)));
    return lines;
  };

  /** The most ink wins, the number's above all, as long as the name can be read on a phone held at arm's length. */
  const rate = (lines: Line[]) => {
    const ink = Math.sqrt(lines.reduce((n, l) => n + ruler(l.text, cut) * l.size ** 2 * (l.number ? 1.5 : 1), 0));
    return ink * Math.min(1, ...lines.map((l) => l.size / 95)) * 0.985 ** lines.length;
  };

  /** A comma after the number hangs, so that its digits stand in the middle. */
  const comma = /[,.;:]$/.test(number) ? ruler(number, cut) - ruler(number.slice(0, -1), cut) : 0;
  /** The number on its own line, and no line of words more than `loose` times another. Nothing if it can't be better than `least`. */
  const over = (before: string[], after: string[], loose: number, least: number): Line[] => {
    const texts = number ? [...before, number, ...after] : before;
    const hero = number ? before.length : -1;
    const widest = loose * Math.min(...texts.filter((_, i) => i !== hero).map((line) => fit(line)));
    let sizes = texts.map((line, i) => (i === hero ? Math.min(fit(line), 640) : sizeOf(line, widest)));
    const set = () =>
      stack(
        texts.map((line, i) => {
          const slack = WIDE - ruler(line, cut) * sizes[i];
          return { text: line, size: sizes[i], x: (slack + (i === hero ? Math.max(0, Math.min(comma * sizes[i], slack)) : 0)) / 2, y: 0, number: i === hero };
        }),
      );
    let lines = set();
    // The number gives way first, then every line.
    const floor = 1.6 * Math.max(0, ...sizes.filter((_, i) => i !== hero));
    while (rate(lines) > least && tallOf(lines) > room) {
      const spared = number && sizes[hero] * 0.97 > floor;
      sizes = sizes.map((size, i) => (spared && i !== hero ? size : size * 0.97));
      lines = set();
    }
    return rate(lines) > least ? lines : [];
  };
  /** The number beside the lines after it. Nothing if that is too tall. */
  const beside = (before: string[], after: string[]): Line[] => {
    let lines: Line[] = [];
    // The blank at the left of a numeral, which Safari doesn't measure. Without this the number would stand to the right of the lines above.
    const blank = /^[458]/.test(number) ? 0.003 : 0.025;
    // The larger the number, the narrower the lines beside it, and the less tall: halving finds where they agree.
    let [low, high] = [0, 1200];
    for (let i = 0; i < 11; i++) {
      const size = (low + high) / 2;
      const from = size * (ruler(number, cut) - blank) + 24;
      const width = Math.max(1, WIDE - from);
      const widest = 1.5 * Math.min(...before.map((line) => fit(line)), ...after.map((line) => fit(line, width)));
      const line = (text: string, x: number, wide: number): Line => ({ text, size: sizeOf(text, widest, wide), x, y: 0, number: false });
      lines = stack([...before.map((text) => line(text, 0, WIDE)), ...after.map((text) => line(text, from, width))]);
      const [last, next] = [lines[before.length - 1], lines[before.length]];
      const hero: Line = { text: number, size, x: -blank * size, y: lines.at(-1)!.y, number: true };
      if (hero.y - next.y + upOf(next.text) * next.size > upOf(number) * size) low = size;
      else high = size;
      const short = last ? Math.max(0, dropOf(last, hero) - (hero.y - last.y)) : 0;
      for (const l of [...lines.slice(before.length), hero]) l.y += short;
      lines.push(hero);
    }
    // The spaces around the headline can give a little.
    return tallOf(lines) <= room + 20 ? lines : [];
  };

  let win: Line[] = [];
  let most = 0;
  for (const before of breaksOf(words.slice(0, number ? at : undefined), number ? 3 : 5))
    for (const after of breaksOf(number ? words.slice(at + 1) : [], 4)) {
      // No line should stop at a small word or run on past a comma, and no short word should have a line it could share.
      const sense =
        0.94 ** [...before.slice(0, -1), ...after.slice(0, -1)].filter((line) => DANGLING.test(line)).length *
        0.97 ** [...before, ...after].filter((line) => line.includes(", ")).length *
        0.92 ** [before, after].flatMap((lines) => (lines.length > 1 ? lines : [])).filter((line) => line.length < 6 && !line.endsWith(",")).length;
      const short = number && ruler(number, cut) < 1.6 && after.length;
      const offer = (lines: Line[]) => {
        if (lines.length && rate(lines) * sense > most) [win, most] = [lines, rate(lines) * sense];
      };
      // Short lines kept small can leave the number more room.
      if (after.length < 4) for (const loose of number ? [1.5, 1.15] : [1.5]) offer(over(before, after, loose, most / sense));
      if (short) offer(beside(before, after));
    }
  return { lines: win, tall: tallOf(win) };
}

/* ------------------------------------------------------------------ parts */

const rule = (ctx: Ctx, y: number, thick: number) => ctx.fillRect(LEFT, y, WIDE, thick);

/** The name in capitals, the first of each word larger, as wide as the page. */
function setTitle(ctx: Ctx, ruler: Ruler, text: string, y: number, cut: Cut) {
  const [first, gap, word] = [1.28, 0.012, 0.3];
  const parts = text.toUpperCase().split(" ").flatMap((w) => [{ text: w[0], size: first, after: gap }, { text: w.slice(1), size: 1, after: word }]);
  const size = WIDE / (parts.reduce((n, p) => n + ruler(p.text, cut) * p.size + p.after, 0) - word);
  let x = LEFT;
  for (const p of parts) {
    write(ctx, p.text, x, y, size * p.size, cut);
    x += (ruler(p.text, cut) * p.size + p.after) * size;
  }
}

/** The first day of each month, in weeks. */
const MONTHS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334].map((day) => day / 7);
const STEP = WIDE / 52;
const YEAR_TALL = 40 + 7 * STEP + 30;

/** The year as a halftone: a column for each week, a dot for each day, large where there was practice. */
function setYear(ctx: Ctx, bright: Ctx | null, weeks: number[], y: number, cuts: ReturnType<typeof cutsOf>) {
  write(ctx, "The year, week by week", LEFT, y + 22, 28, cuts.head);
  write(ctx, `One dot, one day of practice${bright ? ". Best week in red" : ""}`, RIGHT, y + 22, 25, cuts.note, "right");
  const foot = y + 40 + 7 * STEP;
  const best = weeks.lastIndexOf(Math.max(...weeks));
  for (let week = 0; week < 52; week++)
    for (let day = 0; day < 7; day++) {
      const there = day < (weeks[week] ?? 0);
      const c = there && week === best && bright ? bright : ctx;
      c.beginPath();
      c.arc(LEFT + (week + 0.5) * STEP, foot - (day + 0.5) * STEP, STEP * (there ? 0.42 : 0.1), 0, 7);
      c.fill();
    }
  MONTHS.forEach((from, i) => write(ctx, "JFMAMJJASOND"[i], LEFT + (from + 2.17) * STEP, foot + 26, 22, cuts.label, "center"));
}

/** The stories side by side, in the largest type that keeps them low, so the headline has the room. */
function setStories(ctx: Ctx, ruler: Ruler, stories: NewsWords["stories"], cuts: ReturnType<typeof cutsOf>) {
  const width = (WIDE - GUTTER * (stories.length - 1)) / stories.length;
  const fits = (text: string, size: number, cut: Cut) => wordsOf(text).every((w) => ruler(w, cut) * size <= width);
  let scale = 1.35;
  let rows: { heads: string[]; texts: string[] }[] = [];
  let tall = 0;
  for (; ; scale -= 0.03) {
    rows = stories.map((s) => ({ heads: breakText(ruler, s.head, width / (32 * scale), cuts.head), texts: breakText(ruler, s.text, width / (27 * scale), cuts.text) }));
    tall = (65 + 42 + 34 * (Math.max(...rows.map((r) => r.heads.length + r.texts.length)) - 1) + 8) * scale;
    if (scale < 0.75 || (tall <= (scale > 0.98 ? 222 : 262) && stories.every((s) => fits(s.head, 32 * scale, cuts.head) && fits(s.text, 27 * scale, cuts.text)))) break;
  }
  const draw = (y: number) =>
    stories.forEach((story, i) => {
      const x = LEFT + i * (width + GUTTER);
      if (i) ctx.fillRect(x - GUTTER / 2 - 0.8, y, 1.6, tall);
      const size = Math.min(92 * scale, width / ruler(story.number, cuts.number));
      let line = y + 65 * scale;
      write(ctx, story.number, x - size * 0.02, line, size, cuts.number);
      line += 8 * scale;
      for (const head of rows[i].heads) write(ctx, head, x, (line += 34 * scale), 32 * scale, cuts.head);
      for (const text of rows[i].texts) write(ctx, text, x, (line += 34 * scale), 27 * scale, cuts.text);
    });
  return { tall, draw };
}

/** Sets the whole page: `black` and `red` are the two plates it is printed from. */
function setPage(black: Ctx, red: Ctx, words: NewsWords, art: Art) {
  const cuts = cutsOf(art);
  const ruler = rulerFor(black);
  setTitle(black, ruler, "The Mahayuddh Daily", 312, cuts.title);
  rule(black, 330, 5);
  rule(black, 338.5, 1.6);
  write(black, words.date, LEFT, 368, 26, cuts.label);
  write(black, "Price: one question a day", RIGHT, 368, 26, cuts.label, "right");
  rule(black, 380, 1.6);

  // The foot: what a friend should do next, where Indian dailies carry a strip of advertising.
  const strip = { y: 1578, tall: 64 };
  black.fillRect(LEFT, strip.y, WIDE, strip.tall);
  black.globalCompositeOperation = "destination-out";
  const line = strip.y + 42;
  write(black, "What would your headline say?", LEFT + 20, line, 30.5, cuts.head);
  write(black, words.address, RIGHT - 20, line, Math.min(27, 340 / ruler(words.address, cuts.label)), cuts.label, "right");
  black.globalCompositeOperation = "source-over";

  const stories = words.stories.length ? setStories(black, ruler, words.stories, cuts) : null;
  let under = { lines: [""], size: 0 };
  for (let size = stories ? 40 : 66; size > 20; size--) {
    under = { lines: breakText(ruler, words.under, WIDE / size, cuts.under), size };
    if (under.lines.length * size * 1.2 <= (stories ? 102 : 160)) break;
  }
  const underTall = (0.72 + 1.2 * (under.lines.length - 1)) * under.size;

  const from = 402;
  const gaps = stories ? 36 + 26 + 16 + 12 + 16 + 18 : 48 + 40 + 24 + 24;
  const rest = strip.y - from - underTall - YEAR_TALL - (stories?.tall ?? 0) - gaps;
  const headline = setHeadline(black, ruler, words.headline, rest, cuts.headline);
  // Whatever room the headline leaves is shared out between the parts.
  const spare = (rest - headline.tall) / 4;

  let y = from + spare * 0.5;
  headline.lines.forEach((l) => write(l.number ? red : black, l.text, LEFT + l.x, y + l.y, l.size, cuts.headline));
  y += headline.tall + (stories ? 36 : 48) + spare;
  under.lines.forEach((l, i) => write(black, l, MIDDLE, y + (0.72 + 1.2 * i) * under.size, under.size, cuts.under, "center"));
  y += underTall + (stories ? 26 : 40) + spare;
  rule(black, y - 2, 5);
  y += 16;
  setYear(black, headline.lines.some((l) => l.number) ? null : red, words.weeks, y, cuts);
  y += YEAR_TALL + 12 + spare * 0.75;
  if (stories) {
    rule(black, y, 1.6);
    stories.draw(y + 16);
  }
}

/* --------------------------------------------------------------- printing */

/** The same chances every time, so a picture never changes between two drawings. */
function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let grainTile: HTMLCanvasElement | undefined;
/** Where newsprint takes less ink: clouds, mottle and small bare spots. The more solid the tile, the less ink. */
function grain(): HTMLCanvasElement {
  if (grainTile) return grainTile;
  const n = 512;
  const roll = dice(4);
  const layer = (cell: number) => {
    const side = n / cell;
    const values = Array.from({ length: side * side }, roll);
    const ease = (t: number) => t * t * (3 - 2 * t);
    return (x: number, y: number) => {
      const [i, j] = [Math.floor(x / cell), Math.floor(y / cell)];
      const [u, v] = [ease(x / cell - i), ease(y / cell - j)];
      const value = (a: number, b: number) => values[((j + b) % side) * side + ((i + a) % side)];
      return (value(0, 0) * (1 - u) + value(1, 0) * u) * (1 - v) + (value(0, 1) * (1 - u) + value(1, 1) * u) * v;
    };
  };
  const [cloud, blot, speck] = [layer(64), layer(8), layer(2)];
  const tile = canvasOf(n, n);
  const image = tile.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [b, s] = [blot(x, y), speck(x, y)];
      const mottle = b * 0.55 + s * 0.45;
      image.data[(y * n + x) * 4 + 3] = 255 * Math.min(0.55, 0.05 * cloud(x, y) + 0.1 * Math.max(0, mottle - 0.25) + 2.4 * Math.max(0, b * 0.3 + s * 0.7 - 0.86));
    }
  tile.putImageData(image, 0, 0);
  return (grainTile = tile.canvas);
}

/** Ink cracks off along the folds. */
function crack(ctx: Ctx) {
  const roll = dice(9);
  const flake = (x: number, y: number, wide: number, tall: number) => {
    ctx.beginPath();
    ctx.ellipse(x, y, wide / 2, tall / 2, (roll() - 0.5) * 0.7, 0, 7);
    ctx.fill();
  };
  for (let x = 60; x < 1030; x += 1.6 + roll() * 2.6) {
    ctx.globalAlpha = 0.3 + roll() * 0.7;
    flake(x, FOLD.y + (roll() - 0.5) * 1.6, 2 + roll() * 5, 0.9 + roll() ** 2 * 3.8);
    if (roll() < 0.12) flake(x, FOLD.y + (roll() - 0.5) * 13, 1.2 + roll() * 2.6, 1 + roll() * 1.6);
  }
  for (let y = 176; y < 1722; y += 2 + roll() * 4) {
    ctx.globalAlpha = 0.1 + roll() * 0.45;
    flake(FOLD.x + (roll() - 0.5) * 1.2, y, 0.7 + roll() ** 2 * 2.2, 2 + roll() * 4.5);
  }
  ctx.globalAlpha = 1;
}

/** The paper's own colour, and how much of its fibre and light still shows under solid black. */
const PAPER = [218, 207, 196];
const RELIEF = 0.42;
const BLACK = [44, 42, 43];
/** Papers print red as one ink over another, and the two never quite meet. */
const REDS = [
  { ink: "rgb(255 184 146)", dx: -1.4, dy: 1 },
  { ink: "rgb(209 74 122)", dx: 1, dy: -0.7 },
];

/**
 * The whole page on its sheet. Blending only, and never reading a pixel back:
 * some browsers answer that with noise.
 */
function printPage(words: NewsWords, art: Art, width: number, height: number): HTMLCanvasElement {
  const k = width / STORY.width;
  const [sheet, black, red, flat, worn, solid] = Array.from({ length: 6 }, () => canvasOf(width, height));
  for (const c of [black, red, worn]) c.scale(k, k);
  setPage(black, red, words, art);

  /** Lays a plate on the folded sheet, a little soft, and thins the ink. */
  const lay = (plate: Ctx, dx = 0, dy = 0) => {
    // Lines lean a hair to each side of the fold.
    const fold = Math.round(FOLD.x * k);
    flat.setTransform(1, 0, 0, 1, 0, 0);
    flat.clearRect(0, 0, width, height);
    for (const [from, to, lean] of [[0, fold, -0.0042], [fold, width, 0.0042]]) {
      flat.setTransform(1, lean, 0, 1, dx * k, dy * k - lean * fold);
      flat.drawImage(plate.canvas, from, 0, to - from, height, from, 0, to - from, height);
    }
    worn.globalCompositeOperation = "copy";
    worn.drawImage(flat.canvas, 0.5, 0.5, STORY.width, STORY.height);
    worn.globalCompositeOperation = "destination-out";
    worn.fillStyle = worn.createPattern(grain(), "repeat")!;
    worn.fillRect(0, 0, STORY.width, STORY.height);
    worn.fillStyle = "#000";
    crack(worn);
  };

  sheet.drawImage(art.photos.paper, 0, 0, width, height);
  if (words.table) {
    // The paper is nearly grey, so a new hue shows only on the table.
    sheet.globalCompositeOperation = "hue";
    sheet.fillStyle = words.table;
    sheet.fillRect(0, 0, width, height);
    // As strong as the yellow, any other colour is a neon one.
    sheet.globalCompositeOperation = "saturation";
    sheet.globalAlpha = 0.45;
    sheet.fillStyle = "#888";
    sheet.fillRect(0, 0, width, height);
    sheet.globalAlpha = 1;
  }
  sheet.globalCompositeOperation = "multiply";
  for (const { ink, dx, dy } of REDS) {
    lay(red, dx, dy);
    worn.globalCompositeOperation = "source-in";
    worn.fillStyle = ink;
    worn.fillRect(0, 0, STORY.width, STORY.height);
    sheet.drawImage(worn.canvas, 0, 0);
  }

  // The sheet as it would look under solid black: the photo faded, then darkened until its middle grey is the ink.
  solid.fillRect(0, 0, width, height);
  solid.globalAlpha = RELIEF;
  solid.drawImage(art.photos.paper, 0, 0, width, height);
  solid.globalAlpha = 1;
  solid.globalCompositeOperation = "difference";
  solid.fillStyle = `rgb(${PAPER.map((p, i) => Math.round(p * RELIEF - BLACK[i])).join(" ")})`;
  solid.fillRect(0, 0, width, height);
  lay(black);
  solid.globalCompositeOperation = "destination-in";
  solid.drawImage(worn.canvas, 0, 0);
  sheet.globalCompositeOperation = "source-over";
  sheet.drawImage(solid.canvas, 0, 0);

  // Safari holds on to a canvas's memory until it is made small.
  for (const c of [black, red, flat, worn, solid]) c.canvas.width = 0;
  return sheet.canvas;
}

const printed = new Map<string, HTMLCanvasElement>();

/** A front page about one person's year. Nothing in it moves. The typefaces must be loaded first, because a page is printed once and kept. */
export const drawNews: (ctx: Ctx, words: NewsWords, art: Art, since: number) => boolean = (ctx, words, art) => {
  const k = ctx.getTransform().a;
  const [width, height] = [Math.round(STORY.width * k), Math.round(STORY.height * k)];
  const key = JSON.stringify([width, art.display, art.sans, words]);
  let page = printed.get(key);
  if (!page) {
    page = printPage(words, art, width, height);
    printed.set(key, page);
    // One on the screen and one being saved is enough: each takes 8 MB.
    if (printed.size > 2) printed.delete(printed.keys().next().value!);
  }
  ctx.drawImage(page, 0, 0, STORY.width, STORY.height);
  return false;
};
