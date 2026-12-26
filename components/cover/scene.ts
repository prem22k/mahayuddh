/**
 * The photographed book, and everything its two painters (browser and server)
 * must agree on. Every position is in pixels of the photo, 1080 by 1920.
 */
export const PHOTO = { width: 1080, height: 1920 } as const;

/** The part of the front board that is stamped, right of the hinge. */
export const FACE = { x: 160, y: 334, width: 822, height: 1264 } as const;

/** What a picture shows of the photo: `scale` times the photo, starting at x, y. */
export const VIEWS = {
  story: { width: 1080, height: 1920, scale: 1, x: 0, y: 0 },
  /** The preview under a shared address: close up, the words and both borders. */
  link: { width: 1200, height: 630, scale: 10 / 9, x: 0, y: 682 },
  /** The book and its shadow with nothing behind them, for lying on a page. */
  book: { width: 1020, height: 1510, scale: 1, x: 60, y: 290 },
} as const;
export type View = keyof typeof VIEWS;

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

/** The site's own colours, as cloth, with the table each lies on. */
const CLOTHS = {
  blue: { cloth: "#2b4bb8", table: "#2b4bb8", ribbon: "#f3b52f" },
  red: { cloth: "#b3293a", table: "#b3293a", ribbon: "#f3b52f" },
  green: { cloth: "#0d7449", table: "#0d7449", ribbon: "#f3b52f" },
  gold: { cloth: "#f3b52f", table: "#f3b52f", ribbon: "#b3293a" },
  black: { cloth: "#1f2533", table: "#1f2533", ribbon: "#b3293a" },
  white: { cloth: "#e9e4d8", table: "#eceae4", ribbon: "#2b4bb8" },
} as const;

/** Metal leaf from its darkest angle through the glint and back, or flat ink. */
const FOILS = {
  gold: [[0, "#c8953a"], [0.2, "#e0b050"], [0.4, "#f7dc93"], [0.5, "#fff8dc"], [0.6, "#f3cf78"], [0.8, "#cf9c40"], [1, "#c8953a"]],
  silver: [[0, "#a4adb7"], [0.2, "#c3cbd3"], [0.4, "#e9eef2"], [0.5, "#ffffff"], [0.6, "#dde3e8"], [0.8, "#adb6bf"], [1, "#a4adb7"]],
  ink: [[0, "#161a24"], [0.4, "#252b3a"], [0.5, "#3f4759"], [0.6, "#252b3a"], [1, "#161a24"]],
} as const;

/** What a book is bound in. Gold and white cloth can only be read in ink. */
export interface Look {
  cloth: keyof typeof CLOTHS;
  foil: keyof typeof FOILS;
}

const luma = ([r, g, b]: Rgb | readonly number[]) => r * 0.3 + g * 0.59 + b * 0.11;

/** The foil's 256 colours, the light sliding along them. */
function foilRamp(foil: Look["foil"]): Uint8Array {
  const stops = FOILS[foil].map(([at, hex]) => ({ at, color: rgb(hex) }));
  const out = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    const n = Math.max(1, stops.findIndex((s) => s.at >= t));
    const [a, b] = [stops[n - 1], stops[n]];
    const k = (t - a.at) / (b.at - a.at);
    for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(a.color[c] + (b.color[c] - a.color[c]) * k);
  }
  return out;
}

/** The table as the photo's light shows it, for a page that carries on where the picture stops. */
export const tableNow = (look: Look) => `rgb(${rgb(CLOTHS[look.cloth].table).map((n) => Math.round(n * 0.95)).join(" ")})`;

export interface Paints {
  cloth: Rgb;
  table: Rgb;
  ribbon: Rgb;
  /** What is printed on the table: light on a dark one, dark on a light one. */
  print: Rgb;
  /** 0 for black cloth, 1 for white. */
  light: number;
  ramp: Uint8Array;
}

export function paintsOf(look: Look): Paints {
  const { cloth, table, ribbon } = CLOTHS[look.cloth];
  const t = rgb(table);
  return {
    cloth: rgb(cloth),
    table: t,
    ribbon: rgb(ribbon),
    print: rgb(luma(t) < 140 ? "#f4efe2" : "#1f2533"),
    light: luma(rgb(cloth)) / 255,
    ramp: foilRamp(look.foil),
  };
}

/** The photo's own brightness of cloth and of table, so 1 means "as lit as usual". */
export const CLOTH_LUM = 178;
export const TABLE_LUM = 238;
/** Anything on the table darker than this is the book's shadow. */
export const SHADOW_LUM = 232;

/** Rounded boxes in the photo: left, top, right, bottom, then the corner on the spine side and on the open side. */
export const CASE = [103.3, 333.5, 979, 1599.4, 10, 42.5] as const;
export const PAGES = [126, 340, 984.3, 1604.2, 12, 48] as const;
/** The ribbon's edges bend a little: x = a + b·d + c·d² for d pixels below `top`. */
export const RIBBON = { top: 1601, end: 1777, slope: 0.075, left: [178.5, -0.0359, -7.8e-5], right: [215.3, -0.0175, -1.29e-4] } as const;
