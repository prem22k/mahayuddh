import type { PrimerLang } from "../primers/types.ts";

/** What the "Pick your language" page says about each language. */
export const LANGUAGES: { id: PrimerLang; name: string; good: string; hard: string; work: string; tools: string }[] = [
  {
    id: "python",
    name: "Python",
    good: "The shortest to write and the closest to English. You think about the problem more than the symbols.",
    hard: "It runs slower. A few contest questions with tight time limits are hard to pass.",
    work: "Data, AI, websites, and small programs that save people time.",
    tools: "Its ready-made tools are built in: `list`, `dict`, `set`.",
  },
  {
    id: "cpp",
    name: "C++",
    good: "The fastest of the three, and the usual choice for coding contests.",
    hard: "The most rules to learn at the start, and its error messages can be long.",
    work: "Games, browsers, trading systems and the software inside devices.",
    tools: "Its ready-made tools are called the **STL**: `vector`, `map`, `set`.",
  },
  {
    id: "java",
    name: "Java",
    good: "Strict in a helpful way. It catches many mistakes before the program even runs.",
    hard: "The most typing. Even a one-line program needs a few lines around it.",
    work: "Banks, the systems behind large companies, and Android apps.",
    tools: "Its ready-made tools are called **Collections**: `ArrayList`, `HashMap`, `HashSet`.",
  },
];

/** Programs from basics/code shown in all three languages on that page. */
export const SAMPLES = [
  { code: "hello", label: "Say hello", does: "It prints two lines of text.", output: "Hello\nI am learning to code" },
  { code: "start-top-mark", label: "Find the top mark", does: "It sorts four marks and prints the highest.", output: "Highest: 91" },
];
