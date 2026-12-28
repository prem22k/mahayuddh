"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Link2 } from "lucide-react";
import { STEP, type Press } from "@/components/cover/plate";
import { copyPicture } from "@/components/cards/photo";
import { paintsOf, tableNow } from "@/components/cover/scene";
import { coverFile, loadCover, StampedCover } from "@/components/cover/StampedCover";
import { BLACK_FROM, coverOf, lookOf, sayCover, yearPlate } from "@/components/cover/year";
import { AppLogo } from "@/components/ui/AppLogo";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";
import { reportFailure } from "@/lib/posthog/failures";
import type { Rewind } from "@/lib/rewind";
import { shareTargets, snapchatTarget, withVia, type ShareTarget } from "@/lib/share";
import { cn } from "@/lib/utils";
import { bookCaption } from "@/lib/yearCaption";
import type { YearTitle } from "@/lib/yearTitle";
import { drawnCards } from "./drawnCards";
import { BEAT, RUN } from "./sound";
import { artFor, cardFile, StoryCard, type Drawn } from "./StoryCard";
import s from "./rewind.module.css";

/** Beats after the page turns when each part comes down. The weeks go with the notes in sound.ts, the title with its stamp. */
const BEATS = [RUN.title, RUN.title + 2, RUN.title + 3, RUN.title + 3];
const landsAt = ({ step }: Press) => BEAT * (step < STEP.title ? RUN.from + step * RUN.every : BEATS[step - STEP.title]);
/** By then everything is on the cover, and the other cards and the buttons come up. */
const LANDED = BEAT * (RUN.title + 5);

export interface Colours {
  table: string;
  print: string;
}
/** What the recap ends on: the year, its name, and that name's part of a shared address (null when the server can't sign one). */
export interface Ending {
  data: Rewind;
  title: YearTitle;
  token: string | null;
  /** For a year nobody has proven is theirs: the way to prove it. Until then there is nothing to share. */
  prove?: () => void;
}

/** One finished story picture. There is nothing to set: it is picked, and shared. */
export interface Card {
  id: "board" | "book" | "news";
  name: string;
  /** Said under it on the page, not in the picture. */
  line: string;
  colours: Colours;
  /** The picture in words, for someone who can't see it. */
  label: string;
  /** How long it takes to come in, in ms. */
  moves: number;
  /** The words of a post with this picture. The link comes after them. */
  caption: string;
  /** Left out for the book, which is a live cover. */
  drawn?: Drawn;
  file: () => Promise<File | null>;
}

function cardsOf({ data, title, token }: Ending): Card[] {
  const { host } = window.location;
  const cover = coverOf(data, title);
  const look = lookOf(cover);
  const name = (id: string) => `mahayuddh-${data.year}-${id}.jpg`;
  const book: Card = {
    id: "book",
    name: "Book",
    line: title.why,
    colours: { table: tableNow(look), print: `rgb(${paintsOf(look).print.join(" ")})` },
    label: sayCover(cover),
    moves: 0,
    caption: bookCaption(data.year, title),
    file: async () => {
      const own = await coverFile(yearPlate(cover, "story", host), look, "story", name("book"));
      if (own || !token) return own;
      const res = await fetch(`/api/rewind/picture?link=${token}`);
      return res.ok ? new File([await res.blob()], name("book"), { type: "image/jpeg" }) : null;
    },
  };
  const { board, news } = drawnCards(data, cover.weeks, `${host}/${data.year}`);
  const withFile = (card: Omit<Card, "file"> & { drawn: Drawn }): Card => ({ ...card, file: () => cardFile(card.drawn, name(card.id)) });
  // The book stands in the middle, so there is something to find on both sides.
  return [...(board ? [withFile(board)] : []), book, ...(news ? [withFile(news)] : [])];
}

const kept = new WeakMap<Ending, Card[]>();
/** The cards of an ending, the same ones every time, so that what was made for them is found again. */
function cardsFor(ending: Ending): Card[] {
  const cards = kept.get(ending) ?? cardsOf(ending);
  kept.set(ending, cards);
  return cards;
}

/** Loads the photos and makes the pictures before the end is reached: on a phone that takes long enough to stop the show. */
export async function getReady(ending: Ending) {
  const cards = cardsFor(ending);
  // Nothing to share yet, but the cards are shown all the same.
  if (ending.prove) return void (await Promise.allSettled([loadCover(), ...cards.map((c) => c.drawn && artFor(c.drawn.photos))]));
  for (const card of cards) {
    await fileFor(cards, card);
    await new Promise((rest) => setTimeout(rest, 100));
  }
}

const stop = (e: React.SyntheticEvent) => e.stopPropagation();

interface Props {
  ending: Ending;
  start: number;
  sync: number;
  held: boolean;
  /** Everything is already there: seen before, or no motion wanted. */
  still: boolean;
  onColours: (c: Colours) => void;
}

/** The last moment: the notebook gets a cover of its own, one mark a week, and then the year's name. Then it is one of a few cards to share. */
export function Finale({ ending, start, sync, held, still, onColours }: Props) {
  const reduced = useReducedMotion();
  const { data, title, token, prove } = ending;
  const [host] = useState(() => window.location.host);
  const cards = cardsFor(ending);
  const bookAt = cards.findIndex((c) => c.id === "book");
  const [at, setAt] = useState(bookAt);
  const card = cards[at];
  useLayoutEffect(() => onColours(card.colours), [card, onColours]);

  const cover = useMemo(() => coverOf(data, title), [data, title]);
  const plate = useMemo(() => yearPlate(cover, "book", host), [cover, host]);
  // A tap ends the wait.
  const [landed, setLanded] = useState(still);
  const landing = useMemo(() => (still || landed ? undefined : { start, at: landsAt }), [still, landed, start]);
  useEffect(() => {
    if (landed || held) return;
    const wait = setTimeout(() => setLanded(true), start + LANDED - performance.now());
    return () => clearTimeout(wait);
  }, [landed, held, start]);

  /** Cards that could not be drawn. Asking again makes a new one. */
  const [failed, setFailed] = useState<ReadonlySet<number>>(new Set());
  const [asked, setAsked] = useState(0);
  const failAt = (i: number) => () => setFailed((was) => new Set([...was, i]));

  const deck = useRef<HTMLDivElement>(null);
  const aim = useRef<number | null>(null);
  const middleOf = (i: number) => {
    const slide = deck.current!.children[i] as HTMLElement;
    return slide.offsetLeft + slide.offsetWidth / 2 - deck.current!.clientWidth / 2;
  };
  const near = useRef(at);
  useEffect(() => {
    near.current = at;
  }, [at]);
  useLayoutEffect(() => {
    // At first, and whenever the screen is turned or resized.
    const size = new ResizeObserver(() => (deck.current!.scrollLeft = middleOf(near.current)));
    size.observe(deck.current!);
    return () => size.disconnect();
  }, []);
  const go = (i: number) => {
    aim.current = i;
    setAt(i);
    deck.current!.scrollTo({ left: middleOf(i), behavior: reduced ? "auto" : "smooth" });
  };
  const onScroll = () => {
    const far = cards.map((_, i) => Math.abs(middleOf(i) - deck.current!.scrollLeft));
    const closest = far.indexOf(Math.min(...far));
    // On the way to a card that was asked for, the ones passed don't count.
    if (aim.current !== null && closest !== aim.current) return;
    aim.current = null;
    setAt(closest);
  };

  // A card starts when most of it can be seen: when it is swiped to, or at once on a wide screen.
  const [shown, setShown] = useState<ReadonlySet<number>>(new Set());
  const cameAt = useRef(new Map<number, number>());
  /** Cards that a press has brought all the way in. */
  const [settled, setSettled] = useState<ReadonlySet<number>>(new Set());
  useEffect(() => {
    if (!landed) return;
    const slides = [...deck.current!.children];
    const sight = new IntersectionObserver(
      (all) => {
        const now = all.filter((e) => e.isIntersecting).map((e) => slides.indexOf(e.target));
        for (const i of now) if (!cameAt.current.has(i)) cameAt.current.set(i, performance.now());
        if (now.length) setShown((was) => new Set([...was, ...now]));
      },
      { threshold: 0.6 }
    );
    slides.forEach((el) => sight.observe(el));
    return () => sight.disconnect();
  }, [landed]);

  /** As on the pages before: the first press ends what is moving, and the next one goes on, round and round the cards. */
  const press = (by: 1 | -1) => {
    if (!landed) return setLanded(true);
    const moving = cards.flatMap((c, i) => ((shown.has(i) ? performance.now() - cameAt.current.get(i)! < c.moves : i === at && c.moves) && !settled.has(i) ? [i] : []));
    if (by > 0 && !still && !reduced && moving.length) return setSettled(new Set([...settled, ...moving]));
    go((at + by + cards.length) % cards.length);
  };
  const latest = useRef(press);
  useEffect(() => {
    latest.current = press;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== "ArrowRight" && (e.key !== " " || (e.target as HTMLElement).closest?.("a, button, input"))) return;
      e.preventDefault();
      latest.current(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const from = useRef<{ x: number; y: number } | null>(null);

  return (
    <section
      aria-label={`Your ${cover.year}, to share`}
      className={cn(s.finale, still && s.finaleStill, !landed && s.landing)}
      style={{ "--sync": `${sync}ms`, "--beat": `${BEAT}ms`, "--title": RUN.title } as React.CSSProperties}
      // The page behind turns on taps and arrow keys, and here those are for the cards.
      onPointerDown={(e) => {
        stop(e);
        from.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        stop(e);
        const start = from.current;
        from.current = null;
        if (!landed) return setLanded(true);
        if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
        // The cards beside this one are buttons too.
        if (!(e.target as HTMLElement).closest("a, button, label, [data-at='false'], [data-over]")) press(e.clientX < window.innerWidth * 0.33 ? -1 : 1);
      }}
    >
      <div className={s.finaleHead}>
        {landed && cards.length > 1 ? (
          <fieldset className={s.names} onKeyDown={(e) => e.key.startsWith("Arrow") && stop(e)}>
            <legend className="sr-only">Pick a card</legend>
            {cards.map((c, i) => (
              <label key={c.id}>
                <input type="radio" name="card" className="sr-only" checked={i === at} onChange={() => go(i)} />
                <span>{c.name}</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <h2 className={s.finaleLead}>{cover.present >= BLACK_FROM ? `Black and gold: for ${BLACK_FROM} days or more.` : "Every year gets a name."}</h2>
        )}
      </div>

      <div ref={deck} className={s.deck} onScroll={onScroll} onPointerDown={() => (aim.current = null)}>
        {cards.map((c, i) => (
          <div
            key={c.id}
            className={cn(s.slide, c.drawn ? s.picture : s.laid, c.id === "news" && shown.has(i) && !settled.has(i) && s.spun)}
            data-at={i === at}
            style={{ "--from": i < bookAt ? "-60px" : "60px", "--print": c.colours.print, background: c.drawn && c.colours.table } as React.CSSProperties}
            onClick={i === at ? undefined : () => go(i)}
          >
            {failed.has(i) ? (
              <div role="alert" className={s.missed}>
                <p>This card didn&apos;t load. Your internet may have dropped.</p>
                <button
                  type="button"
                  className={s.second}
                  onClick={() => {
                    setFailed((was) => new Set([...was].filter((n) => n !== i)));
                    setAsked(asked + 1);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : (
              <>
                <p aria-hidden className={cn(s.missed, s.coming)}>
                  Your card is on its way.
                </p>
                {c.drawn ? (
                  <StoryCard key={asked} card={c.drawn} play={still || shown.has(i)} still={still || reduced || settled.has(i)} label={c.label} onFail={failAt(i)} />
                ) : (
                  <StampedCover key={asked} plate={plate} look={lookOf(cover)} view="book" landing={landing} held={held} label={c.label} onFail={failAt(i)} className="h-full" />
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <p className={s.finaleWhy}>{card.line}</p>
      {prove ? (
        <div className={s.share}>
          <button type="button" className={s.main} onClick={prove}>
            Prove it&apos;s yours
          </button>
          <p className={s.hint}>Not proven yet, so it can&apos;t be shared.</p>
          <div className={s.links}>
            <WithFriends proven={false} className={s.second} />
          </div>
        </div>
      ) : landed ? (
        <ShareCard key={card.id} card={card} cards={cards} title={title} year={data.year} token={token} />
      ) : (
        <div className={s.share} aria-hidden />
      )}
    </section>
  );
}

const made = new WeakMap<Card[], Partial<Record<Card["id"], Promise<File | null>>>>();
/** Every picture is made once, one after another, before anyone asks: a phone's share menu needs a finished file at the moment of the tap. */
function fileFor(cards: Card[], card: Card): Promise<File | null> {
  const files = made.get(cards) ?? {};
  made.set(cards, files);
  return (files[card.id] ??= card.file().catch((e) => void reportFailure("A picture to share wasn't made", e)).then((file) => {
    // One that failed, on a bad connection perhaps, is made again when it is next asked for.
    if (!file) delete files[card.id];
    return file ?? null;
  }));
}

/** Where the recap leads: the picture is about last year, and this is the next one. */
const WithFriends = ({ proven, className }: { proven: boolean; className: string }) => (
  <Link href="/squad" className={className} onClick={() => track("rewind_to_squad", { proven })}>
    Practise with friends
  </Link>
);

const PASTE = typeof navigator !== "undefined" && /Mac/.test(navigator.userAgent) ? "⌘V" : "Ctrl+V";
const round = "inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors";

function ShareCard({ card, cards, title, year, token }: { card: Card; cards: Card[]; title: YearTitle; year: number; token: string | null }) {
  // It only exists after a tap, so the browser can be asked while rendering.
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const [phone] = useState(() => touch && !!navigator.canShare?.({ files: [new File(["x"], "a.jpg", { type: "image/jpeg" })] }));
  const [file, setFile] = useState<File | null>();
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [holding, setHolding] = useState("");
  const wasBlocked = useRef(false);

  const make = useCallback(() => {
    let gone = false;
    void fileFor(cards, card).then(async (f) => {
      if (gone) return;
      setFile(f);
      for (const other of cards) if (!gone) await fileFor(cards, other);
    });
    return () => {
      gone = true;
    };
  }, [cards, card]);
  useEffect(() => {
    // The cards are still sliding in.
    let undo = () => {};
    const wait = setTimeout(() => (undo = make()), 350);
    return () => {
      clearTimeout(wait);
      undo();
    };
  }, [make]);

  const url = token ? withVia(`${window.location.origin}/r/${token}`, { kind: "rewind", id: String(year) }) : "";
  const links = url ? [...shareTargets(url, card.caption), ...(touch ? [] : [snapchatTarget(url)])] : [];
  const post = url ? `${card.caption}\n${url}` : card.caption;
  const tell = (via: string) => track("share_clicked", { artifact: "rewind", via, card: card.id, title: title.id });

  const save = (f: File) => {
    const href = URL.createObjectURL(f);
    if (touch && !phone) return setHolding(href);
    const a = Object.assign(document.createElement("a"), { href, download: f.name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 10_000);
  };

  /** The picture is still being made, or has to be made again. Says so. */
  const waiting = () => {
    if (file) return false;
    setNote(file === null ? "Making the picture again." : "The picture is almost ready.");
    if (file === null) {
      setFile(undefined);
      make();
    }
    return true;
  };

  /** To a story goes the picture alone: with words beside it, Instagram can drop out of the menu. A post gets its caption too. */
  const share = async (how: "story" | "post") => {
    if (waiting() || !file) return;
    setNote("");
    tell(phone ? how : "save");
    if (!phone) return save(file);
    // Copied in the same tap, or a phone won't allow it: a story takes a link only on a sticker, and some apps leave a caption out.
    const text = how === "post" ? post : url;
    let onClipboard = false;
    if (text) void navigator.clipboard?.writeText(text).then(() => (onClipboard = true), () => {});
    const both = { files: [file], text };
    try {
      await navigator.share(how === "post" && navigator.canShare(both) ? both : { files: [file] });
    } catch (e) {
      const why = (e as Error).name;
      if (why === "NotAllowedError") return setNote("The picture is ready. Tap once more.");
      if (why !== "AbortError") {
        setNote("Sharing didn't open, so the picture is downloading instead.");
        return save(file);
      }
    }
    if (onClipboard) setNote(how === "story" ? "Your link is copied. Paste it on a link sticker." : "Caption missing in the app? It's copied, so just paste it.");
  };

  /** Instagram has no address that starts a post, so it gets a saved picture and a copied caption. */
  const forInstagram = async () => {
    if (waiting() || !file) return;
    tell("instagram");
    const ok = await copyText(post);
    save(file);
    setNote(ok ? "Picture saved, caption copied. Start a new post on Instagram." : "Picture saved. Start a new post on Instagram.");
  };

  /**
   * On a computer the app opens with the caption written. No address can carry a picture, so that is copied, to paste.
   * LinkedIn's takes no caption either: its post shows the link's own picture, and the caption is what gets copied.
   */
  const open = async (e: React.MouseEvent, to: ShareTarget) => {
    tell(to.id);
    if (touch || to.id === "snapchat" || wasBlocked.current) return void (wasBlocked.current = false);
    e.preventDefault();
    if (waiting() || !file) return;
    const words = to.id === "linkedin";
    const ok = await (words ? copyText(card.caption) : copyPicture(file));
    if (!ok && !words) save(file);
    const tab = window.open(to.href, "_blank");
    if (tab) tab.opener = null;
    wasBlocked.current = !tab;
    if (!tab) return setNote(`Press ${to.label} once more to open it.`);
    setNote(ok ? `${words ? "Caption" : "Picture"} copied. Press ${PASTE} in your post.` : words ? "" : "Picture saved. Add it to your post.");
  };

  const copyLink = (
    <button
      type="button"
      aria-label="Copy link"
      title="Copy link"
      className={round}
      onClick={async () => {
        tell("copy");
        const ok = await copyText(url);
        setCopied(ok);
        setNote(ok ? "Link copied." : "Couldn't copy the link.");
      }}
    >
      {copied ? <Check className="h-5 w-5" strokeWidth={2} /> : <Link2 className="h-5 w-5" strokeWidth={2} />}
    </button>
  );
  const hint = phone ? (url ? "Your link gets copied too, ready for a link sticker." : "") : url && !touch ? `Your caption gets typed for you. Press ${PASTE} there to add the picture (on LinkedIn, the caption).` : "";

  return (
    <div className={s.share}>
      <button type="button" className={s.main} onClick={() => void share("story")}>
        {phone && (
          <span className="flex gap-1.5">
            <AppLogo app="instagram" />
            <AppLogo app="whatsapp" />
            <AppLogo app="snapchat" />
          </span>
        )}
        {phone ? "Share to your story" : "Save picture"}
      </button>
      <p role="status" className={s.hint}>
        {file === null ? "Couldn't make the picture. Tap to try again." : note || hint}
      </p>
      {phone ? (
        <div className={s.links}>
          <button type="button" className={s.second} onClick={() => void share("post")}>
            <span className="flex gap-1.5">
              <AppLogo app="x" />
              <AppLogo app="threads" />
              <AppLogo app="linkedin" />
            </span>
            Post with a caption
          </button>
          {url && copyLink}
        </div>
      ) : (
        url && (
          <div className={s.links}>
            <button type="button" aria-label="Save the picture and copy the caption for Instagram" title="Instagram" className={round} onClick={() => void forInstagram()}>
              <AppLogo app="instagram" className="h-5 w-5" />
            </button>
            {links.map((t) => (
              <a key={t.id} href={t.href} target="_blank" rel="noopener noreferrer" aria-label={`Post on ${t.label}`} title={t.label} className={round} onClick={(e) => void open(e, t)}>
                <AppLogo app={t.id} className="h-5 w-5" />
              </a>
            ))}
            {copyLink}
          </div>
        )
      )}
      <WithFriends proven className={s.next} />

      {holding && (
        // Where a page can't share or save, as inside some apps, a finger held on a real picture still can.
        <div className={s.holding} data-over>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={holding} alt={card.label} />
          <p>Press and hold the picture to save it. If nothing happens, open this page in your browser.</p>
          <button
            type="button"
            className={s.main}
            onClick={() => {
              URL.revokeObjectURL(holding);
              setHolding("");
            }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
