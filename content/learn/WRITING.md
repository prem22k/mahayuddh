# Writing a course lesson

These lessons are for someone who has never programmed. Read `content/primers/WRITING.md` first: every rule under "How to write", "Blocks" and "Getting it right" applies here too. The models to match are `basics/first-program.ts` and `basics/variables.ts`.

A lesson only uses ideas from the lessons before it. If it needs something new, it teaches it.

## Shape

1. An everyday situation that needs the idea.
2. The idea, with a stepped picture (`cells` or `graph`) wherever something changes over time.
3. A short whole program with `output`, and notes on the parts that are new.
4. A `check` question whose wrong answers are real mistakes.
5. Easy mistakes, as a list.
6. A `try` block: a small task the reader can do with what they know, with `output` and a `hint`.

500 to 800 words. Six to nine blocks. One new idea per lesson.

## Programs

- Snippets go in `<track>/code/<name>.{cpp,java,py}`. Names are unique in the track.
- Each file is a whole program that prints something. No marker lines, no input from the keyboard.
- Same steps and same names in all three languages. Under 25 lines, plain names, a comment only where the code can't speak for itself.
- C++ uses `using namespace std;` and includes exactly the headers it needs, never `bits/stdc++.h`. The Java class is `Main`.
- `output` is exactly what it prints. The checker runs all three and compares:

      node --no-warnings --experimental-strip-types scripts/check-learn-code.mjs <lesson-slug>

- Where the three languages differ (dividing whole numbers, changing a string, printing true), say so in a note. Don't hide it.

## One reader, one language

The reader picked one language and sees only that one. Never make a Python reader wade through C++ rules.

- Start a paragraph, list item, note text, word meaning, hint or check question paragraph with a tag, and only readers of those languages see it: `[python] `, `[java] `, `[cpp, java] `. Exactly that spelling, languages in the order cpp, java, python, one space after.
- When all three differ, write three tagged versions in a row, each complete on its own. Don't name the language in the text, since the reader only sees theirs: not "In Python, write...", just "Write...".
- Text without a tag is for everyone, so it can't mention syntax only one language has.

## Practice links

`practice` lists real, free questions on LeetCode, easiest first. Only add a link you know exists.
