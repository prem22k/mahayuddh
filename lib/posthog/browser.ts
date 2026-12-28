import { scrub, scrubString } from "./scrub.ts";

/**
 * What a browser may send PostHog: page views and screen recordings, with
 * private text and addresses taken out before anything leaves the page.
 */

/** When the privacy page first said that visits are recorded. */
const SAID_AT = Date.parse("2026-12-27T13:00:00+05:30");
/** The privacy page gives people who joined before that until this day. */
export const EVERYONE_FROM = Date.parse("2027-01-03T00:00:00+05:30");

/** Set on a device by the switch in Settings, then Privacy. */
export const NOT_RECORDED = "mahayuddh:not-recorded";
export const parseFlag = (raw: string | null) => (raw === null ? null : raw === "true");

/** People who joined after the privacy page changed agreed to it; the rest start on EVERYONE_FROM. */
export const agreed = (joined: string, now = Date.now()) =>
  Date.parse(joined) >= SAID_AT || now >= EVERYONE_FROM;

/** Paths that name a lesson or a question. Anywhere else the second part can be a person, an invite or a secret link. */
const PLAIN = /^\/(_next\/static|learn|practice|primers|patterns|companies)\//;

/** An address with nothing private in it: no query, no invite code, no username, and only the site for other sites. */
export function plainUrl(raw: string, own = globalThis.location?.origin ?? ""): string {
  const path = raw.startsWith("/") && !raw.startsWith("//");
  if (!path && !/^(https?:)?\/\//i.test(raw)) return /^[a-z][a-z0-9+.-]*:/i.test(raw) ? "" : raw;
  let u: URL;
  try {
    u = new URL(raw, own || "https://x.invalid");
  } catch {
    return "";
  }
  if (!path && u.origin !== own) return u.origin;
  const short = PLAIN.test(u.pathname) ? u.pathname : `/${u.pathname.split("/")[1]}`;
  return path ? short : u.origin + short;
}

type Props = Record<string, unknown>;
const plainProps = (props: Props): Props =>
  Object.fromEntries(
    Object.entries(props)
      // The tab's title can be somebody's name.
      .filter(([k]) => k !== "title")
      .map(([k, v]) => [k, typeof v === "string" && /(url|referrer|pathname)$/i.test(k) ? plainUrl(v) : v])
  );

/** Every event goes through here last. A recording is already hidden by `recording` below. */
export function plainEvent<T extends { event: string; properties: Props; $set?: Props; $set_once?: Props }>(e: T): T {
  return {
    ...e,
    properties: plainProps(e.event === "$snapshot" ? e.properties : scrub(e.properties)),
    ...(e.$set && { $set: plainProps(e.$set) }),
    ...(e.$set_once && { $set_once: plainProps(e.$set_once) }),
  };
}

/** Pages with only our own words on them. */
const OURS = /^\/(learn|companies|contests|practice\/(sql|patterns))(\/|$)/;
const CONTROLS = "button, label, [role=tab], .mobile-tabbar, nav[aria-label=Primary], nav[aria-label=Menu]";

/** Text is hidden unless we know it is ours: a new page or a new kind of post starts out hidden. */
function ours(el: Element | null | undefined): boolean {
  if (!el || el.closest(".ph-mask, pre")) return false;
  const path = location.pathname;
  if (OURS.test(path) && el.closest("main")) return true;
  // A note's title is a button in the notebook.
  return !path.startsWith("/notebook") && !!el.closest(CONTROLS);
}
const hideText = (text: string, el?: Element | null) => (ours(el) ? scrubString(text) : text.replace(/\S/g, "*"));

/** Attributes that say something in words. */
const WORDS = new Set(["title", "alt", "aria-label", "aria-description", "placeholder", "content", "value", "label", "download"]);

/** What a recording may hold. Everything typed is hidden by maskAllInputs. */
export const recording = {
  maskAllInputs: true,
  maskTextSelector: "*",
  maskTextFn: hideText,
  maskAttributeFn: (name: string, value: string, el?: Element) => {
    // A recording can't hold a drawing. This class, which the page itself never has, says that one was there (app/globals.css).
    if (name === "class" && el?.tagName === "CANVAS" && el.getAttribute("role") === "img") return `${value} drawing-in-recording`;
    if (WORDS.has(name)) return hideText(value, el);
    if (el?.tagName !== "LINK" && /^(href|xlink:href|src|srcset|poster|action)$/.test(name)) return plainUrl(value);
    return value;
  },
  maskCapturedNetworkRequestFn: <T extends { name?: string }>(r: T): T => ({ ...r, name: plainUrl(r.name ?? "") }),
  recordHeaders: false,
  recordBody: false,
  captureCanvas: { recordCanvas: false },
};
