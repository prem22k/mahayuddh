import type { PrimerCode, PrimerCodeLang } from "@/types/database";

/** What came back from running a learner's program. */
export interface CodeRun {
  status: "ok" | "compile" | "crash" | "slow";
  out: string;
  err: string;
}

export const MAX_CODE_CHARS = 20_000;
export const MAX_OUTPUT_CHARS = 10_000;

const pick = (code: string, line: RegExp) => code.split("\n").filter((l) => line.test(l));

/** The lines every program needs, with room for the learner's own: the answer's imports and an empty main. */
export function starterCode(answer: PrimerCode, lang: PrimerCodeLang): string {
  if (lang === "python") return "";
  if (lang === "java") {
    const imports = pick(answer.java, /^import /);
    return `${imports.length ? `${imports.join("\n")}\n\n` : ""}public class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n`;
  }
  return `${pick(answer.cpp, /^(#include|using namespace)/).join("\n")}\n\nint main() {\n    \n}\n`;
}

const tidy = (s: string) => s.replace(/[ \t\r]+$/gm, "").replace(/\n+$/, "");

/** Same text, ignoring spaces at line ends and blank lines at the end. */
export const sameOutput = (a: string, b: string) => tidy(a) === tidy(b);

/** The line of the learner's program an error message points at, if it names one. */
export function errorLine(err: string): number | null {
  const python = [...err.matchAll(/File "main\.py", line (\d+)/g)].at(-1);
  const m = python ?? /\bmain\.cpp:(\d+)/.exec(err) ?? /\bMain\.java:(\d+)/.exec(err);
  return m ? Number(m[1]) : null;
}

/** What Enter types in the editor: a new line, as far in as this one, and one step more after { or a colon. */
export function newLine(before: string): string {
  const line = before.slice(before.lastIndexOf("\n") + 1);
  return `\n${/^\s*/.exec(line)![0]}${/[{:]\s*$/.test(line) ? "    " : ""}`;
}

/** Tells a lesson's code boxes apart when saving: "Your turn" is "", "Your turn: undo" is ":undo". */
export const boxName = (heading: string) => heading.replace(/^Your turn/, "").replace(/\s+/g, "");
