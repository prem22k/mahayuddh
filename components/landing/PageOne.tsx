"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { joins } from "@/components/book/spine";
import { InlineText } from "@/components/notebook/RichText";
import { track } from "@/lib/analytics";
import { FIRST_LANGS, firstProgram, readProgram, type FirstLang, type Reading } from "@/lib/firstLine";
import { graphemes } from "@/lib/pictureText";
import { cn } from "@/lib/utils";
import { SIGNUP, useBookName } from "./bookName";
import s from "./page.module.css";

const LANG: Record<FirstLang, string> = { python: "Python", cpp: "C++", java: "Java" };
const PIECES = /("[^"\n]*"?|'[^'\n]*'?|\b(?:print|cout|endl|System\.out\.println)\b)/;

/** Page 1: empty, except for one line of code about the visitor. They run it. */
export function PageOne() {
  const [name] = useBookName();
  const [lang, setLang] = useState<FirstLang>("python");
  /** Null until they change the line themselves; then it stays theirs. */
  const [own, setOwn] = useState<string | null>(null);
  const [run, setRun] = useState<{ reading: Reading; n: number } | null>(null);
  const [worked, setWorked] = useState(false);
  const code = own ?? firstProgram(lang, name.trim() || "new here");
  const answer = useRef<HTMLDivElement>(null);
  const keep = useRef<HTMLAnchorElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const press = (e: React.FormEvent) => {
    e.preventDefault();
    box.current?.blur();
    const reading = readProgram(code, lang);
    if (!run) track("first_line_run", { kind: lang, outcome: "mistake" in reading ? "mistake" : "printed" });
    setRun((was) => ({ reading, n: (was?.n ?? 0) + 1 }));
    if ("prints" in reading && reading.prints.trim()) setWorked(true);
  };
  useEffect(() => {
    // On a small phone the button under the answer would be off the screen.
    if (run) (worked ? keep : answer).current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [run, worked]);

  const longest = Math.max(...code.split(/\s+/).map((w) => w.length), 8);
  const line = Math.max(...code.split("\n").map((l) => l.length), 24);

  return (
    <section id="page-1" className={cn(s.paper, s.pageOne)} aria-labelledby="page-1-h">
      <p className={s.belongs}>
        This book belongs to <span className={s.owner}>{name}</span>
      </p>

      <form className={s.program} onSubmit={press}>
        <h2 id="page-1-h" className={s.h2}>
          Your first line of code
        </h2>
        <p id="page-1-what" className={s.lede}>
          It tells the computer to print the words between the quotes. Press Run.
        </p>
        <div className={s.editor}>
          <div className={s.code} style={{ "--token": longest, "--line": line } as React.CSSProperties}>
            <pre aria-hidden>
              {code.split(PIECES).map((piece, i) => (
                <span key={i} className={i % 2 ? (/^["']/.test(piece) ? s.str : s.fn) : undefined}>
                  {piece}
                </span>
              ))}
              {"\u200b"}
            </pre>
            <textarea
              ref={box}
              aria-label="Your program. You can change it."
              value={code}
              onChange={(e) => setOwn(e.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              rows={1}
            />
          </div>
        </div>
        <div className={s.controls}>
          <button id="run" type="submit" className={s.run} data-quiet={worked} aria-describedby="page-1-what">
            {run ? "Run again" : "Run"}
          </button>
          <fieldset className={s.langs}>
            <legend className="sr-only">The same line in</legend>
            {FIRST_LANGS.map((l) => (
              <label key={l}>
                <input
                  type="radio"
                  name="lang"
                  className="sr-only"
                  checked={l === lang}
                  onChange={() => {
                    setLang(l);
                    setOwn(null);
                    setRun(null);
                  }}
                />
                <span>{LANG[l]}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </form>

      <div ref={answer} className={s.answer} aria-live="polite">
        {run && <Answer key={run.n} reading={run.reading} changed={own !== null} />}
      </div>

      <div className={s.keepBlock}>
        <Link ref={keep} href={SIGNUP} className={s.keep} data-on={worked}>
          <span>Keep this book</span>
          <span aria-hidden>Keep this book</span>
        </Link>
        <p>This makes your account. It is free, and your name comes with you.</p>
      </div>
      <span className={s.folio}>1</span>
    </section>
  );
}

function Answer({ reading, changed }: { reading: Reading; changed: boolean }) {
  if ("mistake" in reading) {
    return (
      <div className={s.mistake}>
        <p>
          <InlineText text={reading.mistake} />
        </p>
        <p>Mistakes are normal. Change it and run it again.</p>
      </div>
    );
  }
  const text = graphemes(reading.prints.replace(/\n+$/, "")).slice(0, 160).join("");
  if (!text.trim()) return <p className={s.after}>It ran, and there was nothing to print. Put some words between the quotes.</p>;
  const words = text.split(/(\s+)/);
  const before = words.map((_, i) => graphemes(words.slice(0, i).join("")).length);
  return (
    <>
      <p className="sr-only">The computer printed: {text}</p>
      <p className={s.printed} data-tall={joins(text)} aria-hidden>
        {words.map((word, i) =>
          /^\s/.test(word) ? (
            word
          ) : (
            <span key={i} className={s.word}>
              {(joins(word) ? [word] : graphemes(word)).map((letter, k) => (
                <span key={k} style={{ "--n": before[i] + k } as React.CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
          )
        )}
      </p>
      <p className={s.after} style={{ "--n": graphemes(text).length + 4 } as React.CSSProperties}>
        {changed ? "That works too." : "It works. You ran your first program. Now try to break it: take out one quote and run it again."}
      </p>
    </>
  );
}
