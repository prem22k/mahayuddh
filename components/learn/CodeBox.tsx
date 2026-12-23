"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Play, RotateCcw } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { runButton } from "@/components/learn/SqlBlocks";
import { LangTabs, LANGS, useCodeLang } from "@/components/primers/CodeTabs";
import { createClient } from "@/lib/supabase/client";
import { boxName, errorLine, MAX_CODE_CHARS, newLine, sameOutput, starterCode, type CodeRun } from "@/lib/codeCheck";
import { loadPython, runPython } from "@/lib/pythonRunner";
import type { PrimerCode, PrimerCodeLang } from "@/types/database";
import { cn } from "@/lib/utils";

/** Runs C++ or Java on our server; throws the sentence to show when it can't. */
async function runOnServer(lang: PrimerCodeLang, code: string): Promise<CodeRun> {
  const { data } = await createClient().auth.getSession();
  const res = await fetch("/api/code/run", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` },
    body: JSON.stringify({ lang, code }),
  }).catch(() => null);
  const body = await res?.json().catch(() => null);
  if (!res?.ok || !body) throw new Error(body?.error ?? "Couldn't reach the server. Check your connection and try again.");
  return body as CodeRun;
}

/** A place to write the answer in any of the three languages, run it, and see whether it prints the right thing. */
export function CodeBox({ answer, output, heading }: { answer: PrimerCode; output: string; heading: string }) {
  const lang = useCodeLang();
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-pattern-tint p-4 md:p-6">
      <LangTabs />
      <Box key={lang} lang={lang} starter={starterCode(answer, lang)} output={output} name={boxName(heading)} />
    </div>
  );
}

function Box({ lang, starter, output, name: box }: { lang: PrimerCodeLang; starter: string; output: string; name: string }) {
  const id = useId();
  const path = usePathname();
  const { user, loading } = useAuth();
  const saved = `mahayuddh_code:${path}:${lang}${box}`;
  const [text, setText] = useState(() => {
    try {
      return localStorage.getItem(saved) ?? starter;
    } catch {
      return starter;
    }
  });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CodeRun | { problem: string } | null>(null);
  const name = LANGS.find((l) => l.id === lang)!.label;
  const needsLogin = lang !== "python" && !user && !loading;

  const change = (next: string) => {
    setText(next);
    setResult(null);
    try {
      if (next === starter) localStorage.removeItem(saved);
      else localStorage.setItem(saved, next);
    } catch {
      // Not saved; it still works until the page closes.
    }
  };

  const check = async () => {
    if (busy || needsLogin || !text.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      setResult(await (lang === "python" ? runPython(text) : runOnServer(lang, text)));
    } catch (e) {
      setResult({ problem: e instanceof Error ? e.message : String(e) });
    }
    setBusy(false);
  };

  return (
    <>
      <label htmlFor={id} className="sr-only">
        Your {name} program
      </label>
      <textarea
        id={id}
        value={text}
        maxLength={MAX_CODE_CHARS}
        onChange={(e) => change(e.target.value)}
        onFocus={() => {
          if (lang === "python") void loadPython().catch(() => {});
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
          e.preventDefault();
          if (e.metaKey || e.ctrlKey) return void check();
          // The browser's own insert, so undo still works.
          document.execCommand("insertText", false, newLine(text.slice(0, e.currentTarget.selectionStart)));
        }}
        rows={Math.max(6, text.split("\n").length + 1)}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        wrap="off"
        placeholder={lang === "python" ? "Write your program here" : undefined}
        className="block w-full resize-y overflow-x-auto rounded-md border border-hairline-strong bg-well px-4 py-3 font-mono text-base leading-6 text-text-primary placeholder:text-text-secondary focus:border-pattern md:text-[15px]"
      />
      {needsLogin ? (
        <p className="text-[15px] leading-6 text-text-primary">
          <Link href={`/login?next=${encodeURIComponent(path)}`} className="font-semibold text-pattern underline underline-offset-[3px]">
            Log in to run {name}
          </Link>
          . What you typed stays here. Python runs without an account.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => void check()} disabled={busy || !text.trim()} className={runButton}>
            <Play className="h-4 w-4" strokeWidth={2} aria-hidden />
            {busy ? "Running…" : "Check my program"}
          </button>
          {text !== starter && !busy && (
            <button
              type="button"
              onClick={() => change(starter)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-sm font-medium leading-5 text-text-secondary transition-colors hover:text-text-primary md:h-10 md:min-h-0"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Start again
            </button>
          )}
          {busy && <SlowNote python={lang === "python"} />}
        </div>
      )}
      <div aria-live="polite" className="flex flex-col gap-3">
        {result && ("problem" in result ? <p className="text-[15px] leading-6 text-text-primary">{result.problem}</p> : <Verdict run={result} output={output} />)}
      </div>
    </>
  );
}

/** Says why it is taking a while, once it is. */
function SlowNote({ python }: { python: boolean }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), 1500);
    return () => clearTimeout(t);
  }, []);
  if (!shown) return null;
  return <p className="text-sm leading-5 text-text-secondary">{python ? "The first run loads Python. After that it's quick." : "This takes a few seconds."}</p>;
}

function Verdict({ run, output }: { run: CodeRun; output: string }) {
  const right = run.status === "ok" && sameOutput(run.out, output);
  const line = errorLine(run.err);
  const where = line ? ` Start at line ${line}, then check the line above it.` : "";
  const text = right
    ? "It prints exactly what it should."
    : {
        ok: run.out.trim() ? "It runs, but it prints something else." : "It runs, but it doesn't print anything.",
        compile: `The computer couldn't read the program, so nothing ran.${where}`,
        crash: run.err.trim()
          ? `The program started, then stopped with an error.${where}`
          : "The program started, then crashed. Check for a position that doesn't exist, like box 5 in a row of 3.",
        slow: "It was still going, so we stopped it. Look for a loop that never ends.",
      }[run.status];
  return (
    <>
      <p className="text-[15px] leading-6 text-text-primary">
        <span className={cn("font-semibold", right ? "text-verified" : "text-error")}>{right ? "Right." : "Not yet."}</span> {text}
      </p>
      {!right && run.out.trim() && <Printed title="Yours prints" text={run.out} />}
      {!right && run.err.trim() && <Printed title="The error message" text={run.err} />}
    </>
  );
}

function Printed({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-md border border-hairline-strong bg-surface px-4 py-3">
      <p className="text-xs font-semibold leading-4 text-text-secondary">{title}</p>
      <pre tabIndex={0} className="mt-1.5 max-h-72 overflow-auto font-mono text-sm leading-[22px] text-text-primary">{text.trimEnd()}</pre>
    </div>
  );
}
