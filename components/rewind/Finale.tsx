"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { STEP, type Press } from "@/components/cover/plate";
import { paintsOf, tableNow } from "@/components/cover/scene";
import { coverFile, StampedCover } from "@/components/cover/StampedCover";
import { BLACK_FROM, coverOf, lookOf, sayCover, yearPlate } from "@/components/cover/year";
import { AppLogo } from "@/components/ui/AppLogo";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";
import type { Rewind } from "@/lib/rewind";
import { shareTargets, snapchatTarget, withVia } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { YearTitle } from "@/lib/yearTitle";
import { drawnCards } from "./drawnCards";
import { BEAT, RUN } from "./sound";
import { cardFile, StoryCard, type Drawn } from "./StoryCard";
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
  /** Left out for the book, which is a live cover. */
  drawn?: Drawn;
  file: () => Promise<File | null>;
}

function cardsOf({ data, title, token }: Ending, host: string): Card[] {
  const cover = coverOf(data, title);
  const look = lookOf(cover);
  const name = (id: string) => `mahayuddh-${data.year}-${id}.jpg`;
  const book: Card = {
    id: "book",
    name: "Book",
    line: title.why,
    colours: { table: tableNow(look), print: `rgb(${paintsOf(look).print.join(" ")})` },
    label: sayCover(cover),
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
  const { data, title, token } = ending;
  const [host] = useState(() => window.location.host);
  const cards = useMemo(() => cardsOf(ending, host), [ending, host]);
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
  useEffect(() => {
    if (!landed) return;
    const slides = [...deck.current!.children];
    const sight = new IntersectionObserver(
      (all) => {
        const now = all.filter((e) => e.isIntersecting).map((e) => slides.indexOf(e.target));
        if (now.length) setShown((was) => new Set([...was, ...now]));
      },
      { threshold: 0.6 }
    );
    slides.forEach((el) => sight.observe(el));
    return () => sight.disconnect();
  }, [landed]);

  return (
    <section
      aria-label={`Your ${cover.year}, to share`}
      className={cn(s.finale, still && s.finaleStill, !landed && s.landing)}
      style={{ "--sync": `${sync}ms`, "--beat": `${BEAT}ms`, "--title": RUN.title } as React.CSSProperties}
      // The page behind turns on taps and arrow keys, and here those are for the cards.
      onPointerDown={stop}
      onPointerUp={(e) => {
        stop(e);
        setLanded(true);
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
            className={cn(s.slide, c.drawn ? s.picture : s.laid, c.id === "news" && shown.has(i) && s.spun)}
            data-at={i === at}
            style={{ "--from": i < bookAt ? "-60px" : "60px", background: c.drawn && c.colours.table } as React.CSSProperties}
            onClick={i === at ? undefined : () => go(i)}
          >
            {c.drawn ? (
              <StoryCard card={c.drawn} play={still || shown.has(i)} still={still || reduced} label={c.label} />
            ) : (
              <StampedCover plate={plate} look={lookOf(cover)} view="book" landing={landing} held={held} label={c.label} className="h-full" />
            )}
          </div>
        ))}
      </div>

      <p className={s.finaleWhy}>{card.line}</p>
      {landed ? <ShareCard key={card.id} card={card} cards={cards} title={title} year={data.year} token={token} /> : <div className={s.share} aria-hidden />}
    </section>
  );
}

const made = new WeakMap<Card[], Partial<Record<Card["id"], Promise<File | null>>>>();
/** Every picture is made once, one after another, before anyone asks: a phone's share menu needs a finished file at the moment of the tap. */
function fileFor(cards: Card[], card: Card): Promise<File | null> {
  const files = made.get(cards) ?? {};
  made.set(cards, files);
  return (files[card.id] ??= card.file().catch(() => null));
}

const round = "inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors";

function ShareCard({ card, cards, title, year, token }: { card: Card; cards: Card[]; title: YearTitle; year: number; token: string | null }) {
  // It only exists after a tap, so the browser can be asked while rendering.
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const [phone] = useState(() => touch && !!navigator.canShare?.({ files: [new File(["x"], "a.jpg", { type: "image/jpeg" })] }));
  const [file, setFile] = useState<File | null>();
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [holding, setHolding] = useState("");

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
  const links = url ? [...shareTargets(url, `My ${year} is called “${title.title}”. What would yours be called?`), ...(touch ? [] : [snapchatTarget(url)])] : [];
  const tell = (via: string) => track("share_clicked", { artifact: "rewind", via, card: card.id, title: title.id });

  const save = (f: File) => {
    const href = URL.createObjectURL(f);
    if (touch && !phone) return setHolding(href);
    const a = Object.assign(document.createElement("a"), { href, download: f.name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 10_000);
  };

  const share = async (via?: string) => {
    if (file === undefined) return setNote("The picture is almost ready.");
    if (file === null) {
      delete made.get(cards)?.[card.id];
      setFile(undefined);
      setNote("Making the picture again.");
      make();
      return;
    }
    setNote("");
    tell(via ?? (phone ? "story" : "save"));
    if (!phone) return save(file);
    // Copied in the same tap: a story takes a link only on a sticker, pasted by hand.
    let onClipboard = false;
    if (url) void navigator.clipboard?.writeText(url).then(() => (onClipboard = true), () => {});
    try {
      // Files only: with text or a link beside it, some apps drop out of the menu.
      await navigator.share({ files: [file] });
    } catch (e) {
      const why = (e as Error).name;
      if (why === "NotAllowedError") return setNote("The picture is ready. Tap once more.");
      if (why !== "AbortError") {
        setNote("Sharing didn't open, so the picture is downloading instead.");
        return save(file);
      }
    }
    if (onClipboard) setNote("Your link is copied. Paste it on a link sticker.");
  };

  return (
    <div className={s.share}>
      <button type="button" className={s.main} onClick={() => void share()}>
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
        {file === null ? "Couldn't make the picture. Tap to try again." : note || (phone && url ? "Your link gets copied too, ready for a link sticker." : "")}
      </p>
      {url && (
        <div className={s.links}>
          {/* Instagram has no web share link, so this hands over the picture itself — the
              share sheet on a phone, a download on a computer — never a pretend post. */}
          <button
            type="button"
            aria-label="Save the picture for your Instagram story"
            title="Instagram"
            className={round}
            onClick={() => void share("instagram")}
          >
            <AppLogo app="instagram" className="h-5 w-5" />
          </button>
          {links.map((t) => (
            <a key={t.id} href={t.href} target="_blank" rel="noopener noreferrer" aria-label={`Send your link on ${t.label}`} title={t.label} className={round} onClick={() => tell(t.id)}>
              <AppLogo app={t.id} className="h-5 w-5" />
            </a>
          ))}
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
        </div>
      )}

      {holding && (
        // Where a page can't share or save, as inside some apps, a finger held on a real picture still can.
        <div className={s.holding}>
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
