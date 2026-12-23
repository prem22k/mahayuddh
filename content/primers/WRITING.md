# Writing a three-level lesson

The model to match is `sliding-window/levels.ts`. Read it fully before writing.

A lesson has the same idea at three levels. The reader picks one and may never open the others.

| Level | Who is reading | What it does |
|---|---|---|
| beginner | Has never programmed. Knows adding, comparing and lists of things. | One everyday story, the slow way, the quick way, a picture to step through, the words needed, the smallest code, how to spot it, easy mistakes. |
| intermediate | Can write a loop and an `if`. | The general pattern on a real interview question, a traced picture, the main code, why it's fast, how the rule changes between questions, easy mistakes. |
| advanced | Has solved a few of these. | Why the method is correct, exactly where it breaks (with a small worked counterexample), one or two harder variants with code, what looks like this pattern but isn't. |

## How to write

- Everyday words and short sentences. If a 14-year-old would stop at a word, explain it right there or don't use it.
- In the beginner level, no term appears before it is explained: not array, index, pointer, node, stack, recursion, hash map, O(n), or even "loop". The `words` block goes before the first code.
- Explain what a thing does before giving its name.
- One small, concrete example per level, with real numbers, carried from the story into the picture and into the code.
- Say why, not only what. "Drop the smaller one, because it can never win now."
- Speak to the reader as "you". No hype ("powerful", "master", "dive in", "simply", "just"), no filler openings, no closing summary, no emoji, no em dashes.
- Vary the story. Shops, buses, cricket, exam marks, queues, maps, family trees, but not the same one twice.
- Don't promise that something is easy.

## Length

Beginner 700 to 1,000 words, intermediate and advanced 700 to 950. Eight to twelve blocks each. Every level has at least one stepped picture and at least one `check` question.

## Blocks

Types and rules are in `types.ts`. Text can use `code` in backticks and **bold** for a key term or the question being asked, and nothing else.

- `window`: a stretch that slides or resizes along a row. Only for sliding windows.
- `cells`: boxes in a row, or a grid with `cols`. Use for arrays, strings, stacks, tables, bits and queues. `lit` is what's being looked at, `done` is finished, `at` names a box, `cells` in a step shows changed contents.
- `graph`: circles and lines. Use for trees, graphs, linked lists and call trees. x runs 0 to 100 (keep 8 to 92), y grows downwards, circles at least 14 apart. A tree with 7 nodes fits as y = 0, 20, 40 and x = 50 / 26, 74 / 12, 38, 62, 88. A linked list of 5 fits at y = 0 and x = 10, 30, 50, 70, 90.
- `check`: the wrong options are mistakes people really make, and `why` names the mistake.
- `code`: names a file in `./code`. Use the existing files where they fit; they're tested.

Pictures have 4 to 8 steps. Labels under a picture are at most three words, and values stay short.

## Getting it right

Every number in a picture, story and answer must come from running the algorithm. Write a throwaway script outside the repo that prints the trace, then copy the values from it. Don't trace in your head.

New code goes in `code/<name>.{cpp,java,py}` with the same three sections as the other files: setup, `---- code ----` (what readers see), `---- checks ----`. The beginner snippet should be under 15 lines with plain names. Same algorithm and same names in all three languages.

## Ladder notes

Rewrite each `note` in the pattern's `ladder` (in `primer.ts`) as one plain sentence saying what is new in that problem. Don't change slugs, tiers or order.

## Before you finish

    npm run -s test:primers
    node scripts/check-primer-code.mjs <slug>

## Teach the pattern, not one solution

Someone who finishes a lesson must be able to solve questions they haven't seen. A lesson that walks through one famous question and stops doesn't do that.

- Every level has a `recipe` block: the steps that never change, the choices you make, and those choices filled in for several **different** questions (2 or more for beginner, 3 or more for the other two). In the beginner level the steps and questions are everyday ones.
- In the intermediate level the recipe comes **first**. Then one row is worked in full with a picture and code. Then a second row is worked in a few sentences, showing what changed. Then an ordered list, "When you meet a new question": the questions to ask yourself, in order, that lead from a new problem to its choices.
- In the advanced level the recipe shows harder questions fitting the same choices, and the text explains the ones that need a new idea.
- Name blocks after the pattern, not after a question. "The pattern", not "House robber".

## guide.ts

One file for each pattern, typed `PatternGuide`. The model is `sliding-window/guide.ts`. It drives the practice page: a learner opens a question and reveals, one at a time, what points to the pattern, what they have to decide, and the one new idea.

- `same` and `decide` match the intermediate recipe.
- There is one entry for every question in the `ladder`, and nothing else.
- `picks` answers each `decide` for that question, in words. No code, except a name or a short expression in backticks.
- `extra` explains the idea a learner would be missing if they only knew the recipe. If the question needs nothing more, leave it out. Never write "use a trick" or name a method without explaining it.
- Everything a question needs must be in the lesson, its `picks` or its `extra`.

    SLUG=<slug> node --no-warnings --experimental-strip-types --test tests/primers/guides.test.mjs
