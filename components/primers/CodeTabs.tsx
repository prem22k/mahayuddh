"use client";

import React, { useSyncExternalStore } from "react";
import { CodeBlock } from "@/components/approach/CodeBlock";
import { cn } from "@/lib/utils";
import type { PrimerCode, PrimerCodeLang } from "@/types/database";

export const LANGS: { id: PrimerCodeLang; label: string }[] = [
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
  { id: "python", label: "Python" },
];

// The reader's language, remembered across lessons so they don't switch every
// page. Storage can be missing or throw (private mode); then it lasts the visit.
const KEY = "mahayuddh_code_lang";
let current: PrimerCodeLang | null = null;
const listeners = new Set<() => void>();

function readLang(): PrimerCodeLang {
  if (current) return current;
  try {
    const v = localStorage.getItem(KEY);
    if (v === "cpp" || v === "java" || v === "python") current = v;
  } catch {
    // Not readable; use the default.
  }
  return (current ??= "cpp");
}

export function chooseCodeLang(next: PrimerCodeLang) {
  current = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Not remembered; still switches this visit.
  }
  listeners.forEach((f) => f());
}

export function useCodeLang(): PrimerCodeLang {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    readLang,
    () => "cpp"
  );
}

/** C++, Java and Python tabs; every block on the page follows the last choice. */
export function LangTabs() {
  const lang = useCodeLang();
  return (
    <div role="tablist" aria-label="Language" className="flex items-center gap-1">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          role="tab"
          aria-selected={lang === l.id}
          onClick={() => chooseCodeLang(l.id)}
          className={cn(
            "inline-flex h-8 min-h-[44px] items-center rounded-md border px-3 font-mono text-xs font-medium transition-colors md:min-h-0",
            lang === l.id
              ? "border-hairline-strong bg-surface-overlay text-text-primary"
              : "border-transparent text-text-secondary hover:bg-surface-raised hover:text-text-primary"
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

/** One snippet in C++, Java and Python, with tabs; every block on the page follows the last choice. */
export function CodeTabs({ code, label }: { code: PrimerCode; label?: string }) {
  const lang = useCodeLang();

  return (
    <div className="flex flex-col gap-2">
      <LangTabs />
      <CodeBlock code={code[lang]} label={label} lineNumbers={false} language={lang} />
    </div>
  );
}
