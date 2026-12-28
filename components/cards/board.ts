import type { BoardWords } from "../../lib/yearCards.ts";
import { fontOf, STORY, widthOf, write, type Cut } from "./letters.ts";

interface Art {
  /** `wood` is board-wood.webp, `light` board-light.webp and `plates` board-plates.webp. The first and last have no sun on them. */
  photos: Record<string, CanvasImageSource & { width: number; height: number }>;
  display: string;
  sans: string;
}

/** The ten boards that apps leave uncovered, one line of paint to each. The photo's gaps are at these heights. */
const TOP = 250;
const BOARD = 139;
const LEFT = 66;
const RIGHT = 1016;
const MIDDLE = 540;

/** Where each plate is in its photo, and its holes, as parts of its own size. The red one is last. */
const PLATES = [
  { x: 0, y: 0, w: 448, h: 570, holes: [[0.2154, 0.0892], [0.8164, 0.0871]] },
  { x: 448, y: 0, w: 448, h: 570, holes: [[0.2041, 0.0926], [0.805, 0.0905]] },
  { x: 0, y: 570, w: 448, h: 570, holes: [[0.2128, 0.0846], [0.8217, 0.0879]] },
  { x: 448, y: 570, w: 448, h: 570, holes: [[0.2028, 0.0901], [0.7993, 0.0862]] },
  { x: 0, y: 1140, w: 600, h: 186, holes: [[0.5, 0.167]] },
];
const RED = 4;
/** Nobody hangs a plate quite straight. */
const TURNS = [-0.006, 0.009, -0.004, 0.011, -0.009, 0.005, 0.008, -0.007];
/** Plates for a number of 1 to 6 digits: as tall as their three boards, or as wide as there is room. */
const SIZES = [[318, 404], [318, 404], [305, 386], [216, 334], [172, 288], [137, 244]];
/** With a fourth board to hang on. */
const TALL = [400, 509];
const SMALL = [84, 108];

interface Hung {
  /** The plate with its digit on, and its shadow on the wood with `PAD` to spare all round. */
  face: HTMLCanvasElement;
  shadow: HTMLCanvasElement;
  w: number;
  h: number;
  /** The place between its nails, how far its middle hangs below that, and how it rests. */
  x: number;
  y: number;
  below: number;
  turn: number;
  nails: { x: number; y: number; r: number }[];
  /** When it reaches its nails, in ms, and how far it falls to them. One that doesn't fall swings down from them. */
  lands: number;
  drop: number;
}
interface Scene {
  wood: HTMLCanvasElement;
  hung: Hung[];
}
const PAD = 60;
/** Everything hangs still by now, in ms. */
const DONE = 1600;

const step = (from: number, to: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function sheet(width: number, height: number, k: number, read = false): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * k);
  canvas.height = Math.round(height * k);
  const ctx = canvas.getContext("2d", { willReadFrequently: read })!;
  ctx.imageSmoothingQuality = "high";
  ctx.scale(k, k);
  return ctx;
}

/** How green plain paint is in the photo of the wood. */
const PLAIN = 89;

/** Puts painted words on the wood as years would have left them: gone in the gaps and scratches, thin along the grain. The redder a word is written in `words`, the more worn it gets. */
function wearIn(wood: CanvasRenderingContext2D, words: CanvasRenderingContext2D, k: number, colour?: string) {
  const { width, height } = wood.canvas;
  // The wear is read off the green of the photo, so another colour goes on after that.
  const from = wood.getImageData(0, 0, width, height).data;
  if (colour) {
    wood.globalCompositeOperation = "color";
    wood.fillStyle = colour;
    wood.fillRect(0, 0, STORY.width, STORY.height);
    wood.globalCompositeOperation = "source-over";
  }
  const image = wood.getImageData(0, 0, width, height);
  const to = image.data;
  const mask = words.getImageData(0, 0, width, height).data;
  const px = (n: number) => Math.round(n * k);
  // How light the wood is, read a little along the grain: 1 is plain green paint, and flecks and scratches are lighter.
  const run = px(5);
  const tone = (at: number) => (from[at + 1] * 2 + from[at + 1 - run * 4] + from[at + 1 + run * 4]) / (4 * PLAIN);
  // The same some boards away and clear of the screws, so words have more wear of their own.
  const elsewhere = (x: number, y: number) =>
    tone(((px(TOP + BOARD * 4) + ((y - px(TOP) + px(BOARD) * 3) % (px(BOARD) * 8))) * width + px(90) + ((x + px(211)) % px(900))) * 4);

  for (let y = 0; y < height; y++) {
    for (let x = run; x < width - run; x++) {
      const i = (y * width + x) * 4;
      if (!mask[i + 3]) continue;
      const here = from[i + 1] / PLAIN;
      const grain = tone(i);
      // Some letters have had more weather than others.
      const patch = 0.1 * Math.sin(x / (97 * k) + y / (61 * k)) * Math.sin(x / (41 * k) - y / (133 * k));
      const on =
        (mask[i + 3] / 255) *
        step(0.3, 0.5, here) *
        (1 - step(1.45, 1.9, here)) *
        (0.55 + 0.45 * step(0.66, 0.9, grain)) *
        (1 - (mask[i] / 255) * step(1.22 - patch, 1.38 - patch, elsewhere(x, y)));
      const shade = 0.95 + 0.25 * Math.max(-0.5, Math.min(0.4, grain - 1));
      to[i] += (243 * shade - to[i]) * on;
      to[i + 1] += (237 * shade - to[i + 1]) * on;
      to[i + 2] += (221 * shade - to[i + 2]) * on;
    }
  }
  wood.putImageData(image, 0, 0);
}

interface Blank {
  text: string;
  /** Which of `PLATES`. */
  plate: number;
  w: number;
  h: number;
  size: number;
}

/** A plate from the photo with its digit fired on. `seed` settles its scratches. */
function enamel({ text, plate, w, h, size }: Blank, art: Art, k: number, seed: number): HTMLCanvasElement {
  const { x, y, w: wide, h: tall } = PLATES[plate];
  const photo = art.photos.plates;
  // A plate narrower than the photo's keeps both its ends and loses some of its middle.
  const whole = (h * wide) / tall;
  const face = sheet(w, h, k);
  face.drawImage(photo, x, y, (wide * w * 0.6) / whole, tall, 0, 0, w * 0.6, h);
  const end = sheet(w, h, k);
  end.drawImage(photo, x, y, wide, tall, w - whole, 0, whole, h);
  const fade = end.createLinearGradient(w * 0.4, 0, w * 0.58, 0);
  fade.addColorStop(0, "transparent");
  fade.addColorStop(1, "#000");
  end.globalCompositeOperation = "destination-in";
  end.fillStyle = fade;
  end.fillRect(0, 0, w, h);
  face.drawImage(end.canvas, 0, 0, w, h);
  if (!text) return face.canvas;

  const ink = sheet(w, h, k);
  const red = plate === RED;
  write(ink, text, w / 2, red ? h * 0.52 + size * 0.24 : h * 0.55 + size * 0.35, size, { face: art.display, weight: 700, at: 72 }, "center");
  // Enamel shines back a little of the sky, most at the top left.
  const sky = ink.createLinearGradient(0, 0, w * 0.8, h);
  sky.addColorStop(0, red ? "#fffdf6" : "#373e53");
  sky.addColorStop(1, red ? "#f8f0de" : "#191e2c");
  ink.globalCompositeOperation = "source-in";
  ink.fillStyle = sky;
  ink.fillRect(0, 0, w, h);

  // Years of knocks: specks, a chip or two and thin scratches. Only those that meet the digit show.
  ink.globalCompositeOperation = "destination-out";
  let r = seed * 7919 + 17;
  const chance = () => (r = (r * 48271) % 2147483647) / 2147483647;
  const unit = Math.min(w, h) / 305;
  for (let n = 0; n < 21; n++) {
    const [cx, cy, a] = [w * (0.15 + 0.7 * chance()), h * (0.2 + 0.68 * chance()), chance() * 3];
    ink.beginPath();
    if (n < 16) {
      const big = unit * (n < 13 ? 0.5 + 0.7 * chance() : 1.6 + 1.6 * chance());
      for (let i = 0; i < 3; i++) ink.ellipse(cx + (chance() - 0.5) * big * 2, cy + (chance() - 0.5) * big * 2, big * (0.5 + chance()), big * (0.4 + 0.6 * chance()), a, 0, 7);
      ink.fill();
    } else {
      const long = unit * (20 + 70 * chance());
      ink.globalAlpha = 0.28;
      ink.lineWidth = Math.max(0.6, unit * 0.9);
      ink.moveTo(cx, cy);
      ink.lineTo(cx + Math.cos(a) * long, cy + Math.sin(a) * long);
      ink.stroke();
    }
  }
  // It lies a hair above the plate, so its far edges have a thin shadow.
  face.shadowColor = "rgba(30, 24, 16, .5)";
  face.shadowBlur = 1.6 * k;
  face.shadowOffsetX = face.shadowOffsetY = 0.9 * k;
  face.drawImage(ink.canvas, 0, 0, w, h);
  return face.canvas;
}

function shadowOf(face: HTMLCanvasElement, w: number, h: number, k: number): HTMLCanvasElement {
  const ctx = sheet(w + PAD * 2, h + PAD * 2, k);
  const lift = Math.max(3, Math.min(w, h) * 0.038);
  // A soft one all round where it keeps out the sky, and a firm one down and to the right where it keeps out the sun.
  for (const [x, y, soft, dark] of [
    [0.4, 0.8, 2.6, 0.55],
    [1.15, 1.45, 0.8, 0.62],
  ]) {
    ctx.shadowColor = `rgba(3, 7, 5, ${dark})`;
    ctx.shadowBlur = lift * soft * k;
    // The plate itself is drawn out of sight: only its shadow lands here.
    ctx.shadowOffsetX = (lift * x + 2000) * k;
    ctx.shadowOffsetY = lift * y * k;
    ctx.drawImage(face, PAD - 2000, PAD, w, h);
  }
  return ctx.canvas;
}

function drawNail(ctx: CanvasRenderingContext2D, { x, y, r }: { x: number; y: number; r: number }) {
  ctx.fillStyle = "rgba(5, 6, 5, .6)";
  ctx.beginPath();
  ctx.arc(x + r * 0.4, y + r * 0.55, r * 1.05, 0, 7);
  ctx.fill();
  const dome = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.05);
  dome.addColorStop(0, "#f4e8d2");
  dome.addColorStop(0.35, "#a8947a");
  dome.addColorStop(1, "#403226");
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
}

function build(words: BoardWords, art: Art, k: number): Scene {
  const { width, height } = STORY;
  const wood = sheet(width, height, k, true);
  wood.drawImage(art.photos.wood, 0, 0, width, height);
  const paint = sheet(width, height, k, true);
  const hung: Hung[] = [];

  const bold: Cut = { face: art.display, weight: 800, at: 72, track: -0.01 };
  const label: Cut = { face: art.display, weight: 700, at: 48 };
  const plain: Cut = { face: art.sans, weight: 600, at: 32 };
  const board = (n: number) => TOP + BOARD * n;
  const fit = (text: string, cut: Cut, most: number, room: number) => Math.min(most, (most * room) / widthOf(paint, text, most, cut));
  const say = (text: string, x: number, y: number, size: number, cut: Cut, align?: "center") => {
    // Small letters would be lost under wear that large ones carry well.
    paint.fillStyle = size > 55 ? "#f00" : "#700";
    write(paint, text, x, y, size, cut, align);
  };

  const hang = (blank: Blank, x: number, y: number, turn: number, lands: number, drop: number) => {
    const { w, h, plate } = blank;
    const whole = (h * PLATES[plate].w) / PLATES[plate].h;
    const holes = PLATES[plate].holes;
    const r = plate === RED ? 6.5 : Math.max(2.6, whole * 0.022);
    const at = (dx: number, dy: number) => ({ x: x + dx * Math.cos(turn) - dy * Math.sin(turn), y: y + dx * Math.sin(turn) + dy * Math.cos(turn) });
    // Its weight pulls it down until each nail is at the top of its hole.
    const nails = holes.map(([hx, hy], i) => ({ ...at((i ? w - (1 - hx) * whole : hx * whole) - w / 2, (hy - 0.5) * h - r * 0.5), r }));
    const below = (0.5 - holes[0][1]) * h;
    const face = enamel(blank, art, k, hung.length + 1);
    hung.push({ face, shadow: shadowOf(face, w, h, k), w, h, ...at(0, -below), below, turn, nails, lands, drop });
  };

  const commas = (text: string) => text.split(",").length - 1;
  const across = (text: string, w: number, gap: number) => (text.length - commas(text)) * (w + gap) - gap + commas(text) * w * 0.24;
  /** A number on plates from `x`, with its commas painted on the wood. `first` is the plate it starts with. */
  const number = (text: string, x: number, y: number, [w, h]: number[], gap: number, first: number, lands: (n: number) => number, falls: boolean) => {
    let n = first;
    for (const c of text) {
      if (c === ",") {
        say(c, x + (w * 0.24 - gap) / 2, y + h * 0.33, w * 0.92, bold, "center");
        x += w * 0.24;
        continue;
      }
      hang({ text: c, plate: n % RED, w, h, size: Math.min(h * 0.92, w * 1.2) }, x + w / 2, y + ((n * 5) % 3) - 1, TURNS[n % TURNS.length], lands(n - first), falls ? y + h : 0);
      x += w + gap;
      n++;
    }
  };

  // Some scripts stand taller than others, and a name has to stay between the top of its board and the plates.
  paint.font = fontOf(bold);
  const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = paint.measureText(words.name);
  const nameSize = Math.min(fit(words.name, bold, 140, RIGHT - LEFT), (148 * bold.at) / (up + down));
  // A big name is painted across the gap behind it; a long one, in smaller letters, stays clear above.
  const base = board(0) + (nameSize > 104 ? 62 : 42) + nameSize * 0.35;
  say(words.name, MIDDLE, Math.max(base, TOP + 2 + (up * nameSize) / bold.at), nameSize, bold, "center");

  // The name has the first board and the question the last. A short number takes a fourth board if the rows leave it one.
  const runs = words.runs.toLocaleString("en-IN");
  const digits = runs.length - commas(runs);
  const boards = digits < 3 && words.rows.length < 4 ? 4 : 3;
  const size = boards === 4 ? TALL : SIZES[Math.min(digits, SIZES.length) - 1];
  const gap = digits < 4 ? 18 : 12;
  // Heaviest first: the number lands plate by plate, then the red one, then the rows, and the empty plates last.
  const beat = Math.min(130, 420 / digits);
  const last = 340 + (digits - 1) * beat;

  // shortcut: the words carry no year of their own, so it is read off the address; give BoardWords a year if the address changes.
  const year = /\/(\d{4})$/.exec(words.address)?.[1];
  const counts = `${words.counts} ${year ? `in ${year}` : "this year"}`;
  say(counts, LEFT, board(boards + 1) + 86, fit(counts, label, 50, 600), label);
  // Hung first, so that it falls from behind the number.
  hang({ text: "not out", plate: RED, w: 324, h: 100, size: 80 }, 854, board(boards + 1) + 74, -0.028, last + 150, 150);
  number(runs, MIDDLE - across(runs, size[0], gap) / 2, board(1 + boards / 2), size, gap, 0, (n) => 340 + n * beat, true);

  const [w] = SMALL;
  const row = (n: number, title: string, under: string, big: number, room: number) => {
    say(title, LEFT, board(n) + 66, big, label);
    say(under, LEFT + 2, board(n) + 112, fit(under, plain, 38, room), plain);
  };
  const rows = words.rows.map((r) => {
    const value = r.value.toLocaleString("en-IN");
    const from = RIGHT - across(value, w, 8);
    return { ...r, value, from, room: from - 28 - LEFT };
  });
  const big = Math.min(...rows.map((r) => fit(r.label, label, 62, r.room)));
  const count = rows.reduce((n, r) => n + r.value.length - commas(r.value), 0);
  // Counted from the right, where the rows line up, so that no plate hangs beside, above or below its twin.
  const firstOf = (i: number, n: number) => i * 2 + 8 - n;
  let landed = 0;
  rows.forEach((r, i) => {
    row(boards + 2 + i, r.label, r.plain, big, r.room);
    number(r.value, r.from, board(boards + 2 + i) + 72, SMALL, 8, firstOf(i, r.value.length - commas(r.value)), () => last + 240 + (landed++ * 300) / count, false);
  });

  // The last row is the reader's own: as many plates, with nothing on them yet.
  const places = Math.min(3, Math.max(2, digits));
  const from = RIGHT - places * (w + 8) + 8;
  row(9, "What’s your score?", words.address, 62, from - 28 - LEFT);
  for (let i = 0; i < places; i++) {
    const n = firstOf(rows.length, places) + i;
    hang({ text: "", plate: n % RED, w, h: SMALL[1], size: 0 }, from + w / 2 + i * (w + 8), board(9) + 72, TURNS[n % TURNS.length], last + 600 + i * 50, 0);
  }

  wearIn(wood, paint, k, words.paint);
  // Read back and painted on, that sheet is slow to draw from; a fresh copy is not.
  const back = sheet(width, height, k);
  back.drawImage(wood.canvas, 0, 0, width, height);
  return { wood: back.canvas, hung };
}

/** One plate and its nails, `ms` after it reached them, or before if that is less than 0. `knock` is how hard the board shakes. */
function drawHung(ctx: CanvasRenderingContext2D, p: Hung, ms: number, knock: number) {
  const nails = () => p.nails.forEach((nail) => drawNail(ctx, nail));
  if (ms < 0) nails();
  const falling = p.drop ? Math.sqrt(p.drop) * 12 : 150;
  if (ms <= -falling) return;

  // How much of its fall is left, 1 to 0, and once it hangs, how lively it still is.
  const left = ms < 0 ? 1 - (1 + ms / falling) ** 2 : 0;
  const one = p.nails.length === 1;
  const alive = ms < 0 ? 1 : Math.exp(-ms / (one ? 260 : 110)) * Math.max(0, 1 - ms / (DONE - p.lands));
  const swing = p.drop ? (one ? -0.17 : p.turn > 0 ? -0.05 : 0.05) : 0;
  const turn = p.turn + swing * alive * (ms < 0 ? 1 : Math.cos(ms / (one ? 66 : 38)));
  // How far its foot stands out from the wood, in radians. A small plate is hung foot out, and slaps down.
  const out = ms < 0 ? (p.drop ? 0.22 : left * 1.57) : 0.22 * alive * Math.abs(p.drop ? Math.cos(ms / 38) : Math.sin(ms / 38)) + knock;

  ctx.save();
  ctx.translate(p.x, p.y - left * p.drop);
  ctx.rotate(turn);
  ctx.save();
  // The further it is from the wood, the further off its shadow falls.
  const off = p.drop ? Math.min(1, left * 5) : 0;
  ctx.transform(1, 0, 0.4 * Math.sin(out), Math.cos(out) + 0.5 * Math.sin(out), 16 * off, 22 * off);
  // A small one comes in edge on, so its shadow deepens as it nears the wood instead of being there before it.
  if (!p.drop) ctx.globalAlpha = 1 - left ** 3;
  ctx.drawImage(p.shadow, -p.w / 2 - PAD, p.below - p.h / 2 - PAD, p.w + PAD * 2, p.h + PAD * 2);
  ctx.restore();
  ctx.scale(1, Math.cos(out));
  ctx.drawImage(p.face, -p.w / 2, p.below - p.h / 2, p.w, p.h);
  ctx.restore();
  if (ms >= 0) nails();
}

/** The last few boards made: a moving one is drawn many times. */
const made = new Map<string, Scene>();

export function drawBoard(ctx: CanvasRenderingContext2D, words: BoardWords, art: Art, since: number): boolean {
  const k = ctx.getTransform().a;
  const key = JSON.stringify([k, words, art.display, art.sans]);
  let scene = made.get(key);
  if (!scene) {
    scene = build(words, art, k);
    if (made.size > 2) made.delete(made.keys().next().value!);
    made.set(key, scene);
  }

  const { width, height } = STORY;
  const now = Math.min(since, DONE);
  ctx.save();
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(scene.wood, 0, 0, width, height);
  // Each heavy plate that lands shakes the ones already up.
  const knock = scene.hung.reduce((sum, { drop, lands }) => (drop > 300 && now > lands ? sum + 0.07 * Math.exp((lands - now) / 70) * Math.abs(Math.sin((now - lands) / 30)) : sum), 0);
  for (const p of scene.hung) drawHung(ctx, p, now - p.lands, knock);
  // Sun and leaves fall on the wood, the paint and the plates alike.
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(art.photos.light, 0, 0, width, height);
  ctx.restore();
  return since < DONE;
}
