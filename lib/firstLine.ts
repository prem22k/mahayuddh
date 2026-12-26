/**
 * Reads a very small program on the landing page: lines that print text between
 * quotes, in three languages. It answers what a real computer would show, or
 * says in one sentence what is wrong. Anything bigger it admits it can't read;
 * the real runners are behind the login.
 */
export const FIRST_LANGS = ["python", "cpp", "java"] as const;
export type FirstLang = (typeof FIRST_LANGS)[number];

export type Reading = { prints: string } | { line: number; mistake: string };

const WORD: Record<FirstLang, string> = { python: "print", cpp: "cout", java: "System.out.println" };
const NAME: Record<FirstLang, string> = { python: "Python", cpp: "C++", java: "Java" };

/** Phones turn " into a curly quote while someone types, and no language knows that one. */
export const straightQuotes = (code: string) => code.replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"').replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'");

/** The program that is already there. A name never breaks out of its quotes. */
export function firstProgram(lang: FirstLang, name: string): string {
  const text = `"Hello, I am ${name.replace(/["\\]/g, "")}"`;
  if (lang === "cpp") return `cout << ${text} << endl;`;
  return lang === "java" ? `System.out.println(${text});` : `print(${text})`;
}

const ESCAPES: Record<string, string> = { n: "\n", t: "\t", '"': '"', "'": "'", "\\": "\\" };
const TOO_BIG = "This small box only knows how to print text between quotes. The one inside runs whole programs.";

class Mistake extends Error {}
const no = (why: string): never => {
  throw new Mistake(why);
};

/** Takes one piece of quoted text off the front: what it says, and what is left. */
function takeText(from: string, lang: FirstLang): [text: string, rest: string] {
  const quote = from[0];
  if (quote === "'" && lang !== "python") no(`In ${NAME[lang]}, text goes between double quotes, like \`"this"\`.`);
  if (quote !== '"' && quote !== "'") no(/^[\p{L}_]/u.test(from) ? "Text needs a quote in front of it, or the computer takes it for one of its own words." : TOO_BIG);
  let text = "";
  for (let i = 1; i < from.length; i++) {
    if (from[i] === quote) return [text, from.slice(i + 1).trim()];
    if (from[i] === "\\") text += ESCAPES[from[++i]] ?? no(TOO_BIG);
    else text += from[i];
  }
  return no("The quote at the end of your text is missing. Every opening quote needs a closing one.");
}

/** One instruction: what it adds to the screen. */
function read(line: string, lang: FirstLang): string {
  const word = WORD[lang];
  const full = `In ${NAME[lang]} this line ends with \`;\`, the way a sentence ends with a full stop.`;
  if (lang === "python" && /^\s/.test(line)) no("Python counts the spaces in front of a line. Begin at the very left.");
  const src = line.trim();
  if (/^["']/.test(src)) no(`This is only text. \`${word}\` is the word that puts it on the screen.`);
  const said = src.match(/^(?:std::)?([\p{L}_][\p{L}\p{N}_.]*)/u)?.[0];
  if (!said) return no(TOO_BIG);
  const mine = lang === "cpp" ? said.replace(/^std::/, "") : said;
  if (mine !== word) no(mine.toLowerCase() === word.toLowerCase() ? `To a computer, \`${mine}\` and \`${word}\` are different words. Here it is \`${word}\`.` : `The computer doesn't know the word \`${mine}\`. Here it is \`${word}\`.`);

  let rest = src.slice(said.length).trim();
  let out = "";
  if (lang === "cpp") {
    if (!rest.startsWith("<<")) no("Between `cout` and what you want to show goes `<<`.");
    while (rest.startsWith("<<")) {
      rest = rest.slice(2).trim();
      const end = rest.match(/^(?:std::)?endl\b/)?.[0];
      if (end) [out, rest] = [`${out}\n`, rest.slice(end.length).trim()];
      else {
        const [text, after] = takeText(rest, lang);
        [out, rest] = [out + text, after];
      }
    }
    if (!rest.startsWith(";")) no(rest ? TOO_BIG : full);
    rest = rest.slice(1).trim();
  } else {
    if (!rest.startsWith("(")) no(`After \`${word}\` comes an opening bracket, \`(\`.`);
    rest = rest.slice(1).trim();
    if (!rest.startsWith(")")) {
      const [text, after] = takeText(rest || no("The bracket you opened is never closed. Put `)` at the end."), lang);
      [out, rest] = [text, after];
    }
    if (!rest.startsWith(")")) no(rest ? TOO_BIG : "The bracket you opened is never closed. Put `)` at the end.");
    rest = rest.slice(1).trim();
    if (lang === "java" && !rest) no(full);
    if (rest.startsWith(";")) rest = rest.slice(1).trim();
    out += "\n";
  }
  if (rest) no(TOO_BIG);
  return out;
}

const ONLY_A_NOTE: Record<FirstLang, RegExp> = { python: /^\s*(?:#|$)/, cpp: /^\s*(?:\/\/|$)/, java: /^\s*(?:\/\/|$)/ };

export function readProgram(code: string, lang: FirstLang): Reading {
  let prints = "";
  for (const [i, line] of straightQuotes(code).split("\n").entries()) {
    if (ONLY_A_NOTE[lang].test(line)) continue;
    try {
      prints += read(line, lang);
    } catch (e) {
      if (e instanceof Mistake) return { line: i + 1, mistake: e.message };
      throw e;
    }
  }
  return { prints };
}
