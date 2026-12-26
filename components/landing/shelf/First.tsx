"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { Wordmark } from "@/components/landing/Brand";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { cleanName, SIGNUP, useBookName } from "../bookName";
import type { OwnBook } from "./moment";
import css from "./first.module.css";
import leftA from "./pictures/left.avif";
import leftW from "./pictures/left.webp";
import leanA from "./pictures/lean.avif";
import leanW from "./pictures/lean.webp";
import middleA from "./pictures/middle.avif";
import middleW from "./pictures/middle.webp";
import rightA from "./pictures/right.avif";
import rightW from "./pictures/right.webp";

const WHAT = "Learn coding, DSA and SQL from zero, with your friends. Free.";
const either = (avif: string, webp: string) => `image-set(url("${avif}") type("image/avif"), url("${webp}") type("image/webp"))`;
const gold = "inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed lg:h-14 lg:w-auto lg:px-8 lg:text-lg";

/** The first screen: a shelf with one gap, and the visitor's own book, which fills it. */
export function First() {
  const [name, setName] = useBookName();
  const [upright, setUpright] = useState(false);
  const [stage, setStage] = useState<"start" | "out" | "kept">("start");
  const still = useReducedMotion();
  const shelf = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const making = useRef<Promise<OwnBook | null> | null>(null);

  /** The book and its cloth load when they are first needed, never with the page. */
  const own = useCallback(
    () => (making.current ??= import("./moment").then((m) => m.OwnBook.make({ shelf: shelf.current!, veil: veil.current!, prop: setUpright })).catch(() => null)),
    []
  );

  const wanted = useRef(name);
  useEffect(() => {
    wanted.current = name;
    if (!name && !making.current) return;
    void own().then((book) => {
      // Someone who types fast has gone on by now; the newest name is the one to stamp.
      if (book && wanted.current === name && (name || book.here)) void book.call(name.trim(), still);
    });
  }, [name, own, still]);

  useEffect(() => {
    const again = () => void making.current?.then((book) => book?.here && book.stand());
    window.addEventListener("resize", again);
    return () => {
      window.removeEventListener("resize", again);
      void making.current?.then((book) => book?.leave());
      making.current = null;
    };
  }, []);

  /** A phone's keyboard covers half the screen: keep the field just above it, and the spine above the field. */
  const makeRoom = () => {
    void own();
    const view = window.visualViewport;
    if (!view) return;
    const move = () => {
      if (view.height > window.innerHeight - 120 || !form.current) return;
      const field = form.current.querySelector("label")!.getBoundingClientRect();
      window.scrollBy({ top: field.bottom + 10 - view.offsetTop - view.height, behavior: still ? "auto" : "smooth" });
    };
    view.addEventListener("resize", move, { once: true });
  };

  async function make(e?: React.FormEvent) {
    e?.preventDefault();
    if (stage === "out") return;
    (document.activeElement as HTMLElement | null)?.blur();
    if (stage === "start") track("book_named", { kind: name.trim() ? "named" : "blank" });
    setStage("out");
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    const land = () => {
      // First, because it changes how tall this screen is.
      flushSync(() => setStage("kept"));
      document.getElementById("page-1")?.scrollIntoView({ behavior: "instant" });
      document.getElementById("run")?.focus({ preventScroll: true });
    };
    const book = await own();
    if (book) await book.show(still, land);
    else land();
  }

  const kept = stage === "kept";
  return (
    <div className={css.page}>
      <header className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 md:px-8">
        <Wordmark />
        <Link href="/login" className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-text-secondary hover:text-text-primary">
          Sign in
        </Link>
      </header>

      <h1 className={cn(css.title, "mx-auto max-w-[1200px] whitespace-nowrap px-4 font-display font-semibold md:px-8")}>How I Learned to Code</h1>
      <p className="px-4 pb-3 text-[17px] leading-6 text-text-secondary md:px-8 lg:hidden">{WHAT}</p>

      <div ref={shelf} className={css.shelf}>
        <div className="hidden sm:block" aria-hidden>
          <div className={css.left} style={{ backgroundImage: either(leftA.src, leftW.src) }} />
          <div className={css.right} style={{ backgroundImage: either(rightA.src, rightW.src) }} />
        </div>
        <picture>
          <source srcSet={middleA.src} type="image/avif" />
          <img className={css.middle} src={middleW.src} fetchPriority="high" alt="Cloth books on a shelf. Each one is called How I Learned to Code, by Arjun, by Priya, by Kiran, by Sana. There is one gap." />
        </picture>
        <picture>
          <source srcSet={leanA.src} type="image/avif" />
          <img className={css.lean} data-upright={upright} src={leanW.src} alt="" />
        </picture>
      </div>
      <div className={css.board}>
        <span className={css.label}>yours</span>
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs leading-none text-text-secondary md:right-8">The rest are examples</span>
      </div>

      <form ref={form} onSubmit={make} className="mx-auto max-w-[1200px] px-4 pb-6 pt-3 md:px-8 lg:grid lg:grid-cols-[1fr_400px_1fr] lg:items-center lg:gap-8 lg:pt-7">
        <label className="flex h-12 items-baseline gap-2 border-b-2 border-text-primary font-display text-2xl focus-within:border-pattern lg:order-2 lg:h-14 lg:text-[32px]">
          <span className="leading-[48px] lg:leading-[56px]">by</span>
          <input
            name="name"
            value={name}
            onChange={(e) => setName(cleanName(e.target.value))}
            onFocus={makeRoom}
            placeholder="your name"
            aria-label="Your name, for the book"
            autoComplete="given-name"
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint="go"
            className="h-full min-w-0 flex-1 bg-transparent font-semibold outline-none placeholder:font-normal placeholder:text-text-secondary"
          />
        </label>
        <div className="mt-3 lg:order-3 lg:mt-0">
          {kept ? (
            <Link href={SIGNUP} className={gold}>
              Keep this book
            </Link>
          ) : (
            <button type="submit" className={gold}>
              {stage === "out" ? "Making your book" : "Make my book"}
            </button>
          )}
        </div>
        <div className={cn("mt-2.5 text-[15px] leading-[21px] text-text-secondary lg:order-1 lg:mt-0 lg:text-[17px] lg:leading-6", !kept && "max-lg:hidden")} aria-live="polite">
          {kept ? (
            <>
              Your book is ready. A free account keeps it for you.
              <button type="button" onClick={() => void make()} className="flex min-h-[44px] items-center font-semibold text-pattern underline-offset-[3px] hover:underline">
                Open it again
              </button>
            </>
          ) : (
            WHAT
          )}
        </div>
      </form>
      <div ref={veil} aria-hidden className="pointer-events-none fixed inset-0 z-40 bg-canvas opacity-0" />
    </div>
  );
}
