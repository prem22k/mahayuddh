import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "Some questions only ever care about the newest thing: undo it, close it, or cancel it. This lesson shows a way of keeping things so the newest one is always in reach.",
    blocks: [
      {
        kind: "text",
        heading: "Typing with an undo key",
        body: `Asha is typing on an old phone. The \`#\` key deletes the last letter.

They press these keys: c, a, x, #, t, #, r. **What word is on the screen at the end?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Write down all the keys. Find the first \`#\`, cross it out along with the letter before it, and copy what is left onto a new line. Then start over and look for the next \`#\`.

It works, but you keep copying the same letters. With a very long message and many deletes, you copy almost everything again and again.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Think of a pile of plates. You put a new plate on top. When you take one away, you take the top one. You never pull one from the middle.

Treat the letters the same way. A letter goes **on top** of the pile. The \`#\` key takes the **top** letter off. Each key is handled once, and nothing is copied again. When the keys run out, whatever is still in the pile is what shows on the screen.

A pile that works like this is called a **stack**. The last thing in is the first thing out.`,
      },
      {
        kind: "cells",
        caption: "The keys and the pile",
        cells: ["c", "a", "x", "#", "t", "#", "r"],
        readouts: ["Pile (top right)", "What happens"],
        steps: [
          { lit: [0], values: ["c", "add c"], note: "c goes on the empty pile." },
          { lit: [1], done: [0], values: ["c a", "add a"], note: "a goes on top of c." },
          { lit: [2], done: [0, 1], values: ["c a x", "add x"], note: "x goes on top. It was a slip." },
          { lit: [3], done: [0, 1, 2], values: ["c a", "take x"], note: "# takes the top letter, x, off." },
          { lit: [4], done: [0, 1, 2, 3], values: ["c a t", "add t"], note: "t goes on top." },
          { lit: [5], done: [0, 1, 2, 3, 4], values: ["c a", "take t"], note: "# takes t off again." },
          { lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["c a r", "add r"], note: "r goes on top. Read the pile from bottom to top: car." },
        ],
      },
      {
        kind: "check",
        question: "The pile is m, a, p with p on top. The keys #, #, e arrive. What is the pile now?",
        options: ["m, e", "e, p", "m, a, e"],
        answer: 0,
        why: "The first # takes p, the second takes a, then e goes on top of m. Deletes always remove the newest letter, never the oldest.",
      },
      {
        kind: "words",
        heading: "Words you need before the code",
        items: [
          { word: "Stack", meaning: "A pile where you add and remove only at the top." },
          { word: "Push", meaning: "Put something on top." },
          { word: "Pop", meaning: "Take the top thing off." },
          { word: "Variable", meaning: "A name for something you want to remember, such as `stack` or `key`." },
          { word: "Loop", meaning: "A way to repeat the same steps, once for each key here." },
        ],
      },
      {
        kind: "code",
        heading: "The pile in code",
        intro: "Python uses a list for the pile, and adds or removes at its end. That end is the top.",
        code: "undo-typing",
        notes: [
          { part: "for key in keys", text: "takes the keys one at a time, in the order pressed." },
          { part: "Adding", text: "[cpp] `push_back` puts a letter on the end. That is a push." },
          { part: "Adding", text: "[java, python] `append` puts a letter on the end. That is a push." },
          { part: "elif stack", text: "checks that the pile isn't empty before taking from it. Pressing delete on a blank screen should do nothing." },
          { part: "The last line", text: "reads the pile from bottom to top as one word." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The undo key is one question. Others use the same pile.",
        same: [
          "Take the things one at a time.",
          "If the new thing finishes off the top one, take the top one off.",
          "Otherwise, or afterwards, put on whatever has to wait.",
        ],
        decide: ["What goes on the pile", "What takes the top off"],
        rows: [
          { question: "What is on the screen after typing with an undo key?", picks: ["letters", "the undo key"] },
          { question: "Which browser page do you see after pressing Back a few times?", picks: ["pages you visited", "the Back button"] },
          { question: "Were boxes unpacked in the right order, inner lid closed first?", picks: ["lids opened", "closing the matching lid"] },
        ],
      },
      {
        kind: "text",
        heading: "What you save",
        body: `Each letter goes on the pile once and comes off at most once. A message of 1,000 keys needs about 1,000 small steps, however many of them are deletes. The price is the room the pile takes up.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "Something undoes or cancels the most recent item.",
          "Things open and close inside each other, like brackets.",
          "You need to go back to where you were just before.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Taking from an empty pile. The program crashes or does something odd.",
          "Forgetting that what you read last is on top, so it comes out first.",
          "Using a pile when you need the oldest item first. That is a queue, like people waiting at a counter.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "Brackets have to close in the reverse of the order they opened. That is exactly the order a stack gives things back.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A stack holds unfinished things, newest on top. What differs is what waits, what removes it, and what you return.",
        same: [
          "**Read** the items one at a time.",
          "**Pop** while the new item finishes off the top one, and use what you popped.",
          "**Push** whatever now has to wait.",
          "**Finish.** Read the answer from the stack or from what you recorded.",
        ],
        decide: ["Keep", "Pop when", "Answer"],
        rows: [
          { question: "Do the brackets match?", picks: ["opening brackets", "a closing bracket arrives", "yes if the stack is empty"] },
          { question: "Work out a sum with signs after numbers", picks: ["numbers", "a sign arrives: pop two, push the result", "the one number left"] },
          { question: "Delete touching pairs of equal letters", picks: ["surviving letters", "the new letter equals the top", "the letters left"] },
          { question: "Tidy a file path with two dots", picks: ["folder names", "two dots arrive", "the names left, joined"] },
        ],
      },
      {
        kind: "text",
        heading: "One row in full",
        body: `You get the text \`{[()()]}\`. **Is every bracket closed by the right kind, in the right order?**

When a closing bracket arrives, it can only close the **newest** one still open. Anything older is wrapped around it. So keep the open ones on a **stack**, a list where you add (push) and remove (pop) at one end only.

Opening bracket: push it. Closing bracket: the top must be its partner, or the text is wrong. A partner means the same kind: \`)\` goes with \`(\`, \`]\` with \`[\`, and \`}\` with \`{\`.

When the text ends, the stack must be empty. Anything left on it was opened and never closed.`,
      },
      {
        kind: "cells",
        caption: "Matching {[()()]}",
        cells: ["{", "[", "(", ")", "(", ")", "]", "}"],
        readouts: ["Stack (top right)", "Move"],
        steps: [
          { lit: [0], values: ["{", "push"], note: "An opener waits for its partner." },
          { lit: [1], done: [0], values: ["{ [", "push"], note: "Another opener, now the newest." },
          { lit: [2], done: [0, 1], values: ["{ [ (", "push"], note: "Three are waiting." },
          { lit: [2, 3], done: [0, 1], values: ["{ [", "pop ("], note: ") matches the top. Remove it." },
          { lit: [4], done: [0, 1, 2, 3], values: ["{ [ (", "push"], note: "A new ( opens." },
          { lit: [4, 5], done: [0, 1, 2, 3], values: ["{ [", "pop ("], note: "Matched and removed." },
          { lit: [1, 6], done: [0, 2, 3, 4, 5], values: ["{", "pop ["], note: "] matches [, which is the top again." },
          { lit: [0, 7], done: [1, 2, 3, 4, 5, 6], values: ["empty", "pop {"], note: "Nothing is left open, so the text is valid." },
        ],
      },
      {
        kind: "code",
        heading: "The check in code",
        code: "valid-parentheses",
        notes: [
          { part: "pairs", text: "maps each closer to the opener it needs, so one comparison works for all three kinds." },
          { part: "not stack", text: "catches a closer with nothing open, such as a lone `]`." },
          { part: "return not stack", text: "rejects leftovers such as `((`." },
        ],
      },
      {
        kind: "check",
        question: "Why does `([)]` fail, even though it has one of each bracket?",
        options: [
          "Because the counts don't match",
          "Because when `)` arrives, the top of the stack is `[`",
          "Because `[` can't be inside `(`",
        ],
        answer: 1,
        why: "The counts do match, which is why counting is not enough. The newest open bracket is `[`, and it has to close first.",
      },
      {
        kind: "text",
        heading: "A second row: numbers wait",
        body: `In \`2 1 + 3 *\` each sign comes after its numbers. Push numbers. At a sign, pop two, combine them, push the result: 2 + 1 = 3, then 3 × 3 = 9.

For subtraction and division, the first one popped goes on the **right**.

The brackets popped one partner. Here a sign pops two numbers and pushes one back.

Searching the bracket text again and again for a touching pair would cost **O(n²)**: twice the text, about four times the work.

Every item is pushed at most once and popped at most once, so this is **O(n)** time, said "order n": twice the input, about twice the work. The stack may hold O(n) items.`,
      },
      {
        kind: "code",
        heading: "Numbers waiting for a sign",
        code: "eval-rpn",
        notes: [
          { part: "b then a", text: "are popped in that order, so `a - b` is the right way round." },
          { part: "Division", text: "here drops the fraction toward zero. Python's `//` rounds down instead, which differs for negatives." },
        ],
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Does the newest unfinished item always get dealt with first? If an older one can go first, use something else.",
          "What has to wait: the item, its position, or a saved total?",
          "Which new item takes the top off, and can it take off more than one?",
          "What happens if the stack is empty at that moment?",
          "At the end, are the leftovers the answer, a failure, or nothing?",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Looking at the top of an empty stack.",
          "Returning true without checking that the stack is empty.",
          "Reading `-11` as a minus sign. Compare the whole token, not its first character.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Stacks that save a whole unfinished job, and stacks where one new item can remove many old ones.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        same: [
          "Read one item.",
          "Pop what it finishes off.",
          "Push what must wait.",
        ],
        decide: ["Keep", "Pop when", "Answer"],
        rows: [
          { question: "Expand 3[a2[c]]", picks: ["text and count before each open bracket", "a ] arrives", "the text built"] },
          { question: "Add and subtract with brackets", picks: ["total and sign before each (", "a ) arrives", "the final total"] },
          { question: "Longest matching stretch of round brackets", picks: ["positions", "a ) arrives", "the longest distance measured"] },
          { question: "Which asteroids survive?", picks: ["survivors", "a bigger or equal left mover arrives", "the survivors"] },
        ],
      },
      {
        kind: "text",
        heading: "What the stack promises",
        body: `After any prefix of the input, the stack holds exactly the things still unresolved, oldest at the bottom. New input can only touch the top, so older items are safe to ignore for now.

That is also the limit. If a new item may resolve something **older** than the newest one, a stack is the wrong tool. With first come, first served, use a queue. With "whichever is smallest", use a heap.

The promise also tells you when you're done. In a matching question, leftovers on the stack are failures. In a cancelling question, leftovers are the answer. Decide which one you have before writing the last line.`,
      },
      {
        kind: "text",
        heading: "Saving the outer job",
        body: `Decode \`3[a2[c]]\`, where a number says how many times to repeat what's in the brackets. You can't finish the outer part until the inner one is done. So on \`[\`, push the text built so far and the count, and start fresh. On \`]\`, pop them and glue: saved text, then the inside repeated.

Each open bracket is one unfinished job, and the newest job finishes first. A function that calls itself does the same thing, using a stack the computer keeps for you. Writing your own stack avoids running out of that one on very deep input.`,
      },
      {
        kind: "cells",
        caption: "Decoding 3[a2[c]]",
        cells: ["3", "[", "a", "2", "[", "c", "]", "]"],
        readouts: ["Text now", "Saved (text, count)"],
        steps: [
          { lit: [0, 1], values: ["empty", "(empty, 3)"], note: "Remember: nothing before, repeat 3 times." },
          { lit: [2], done: [0, 1], values: ["a", "(empty, 3)"], note: "a joins the inside text." },
          { lit: [3, 4], done: [0, 1, 2], values: ["empty", "(a, 2) on top"], note: "Save a and the count 2, then start fresh." },
          { lit: [5], done: [0, 1, 2, 3, 4], values: ["c", "(a, 2) on top"], note: "c is the innermost text." },
          { lit: [6], done: [0, 1, 2, 3, 4, 5], values: ["acc", "(empty, 3)"], note: "Pop (a, 2): a followed by c twice." },
          { lit: [7], done: [0, 1, 2, 3, 4, 5, 6], values: ["accaccacc", "none"], note: "Pop (empty, 3): acc three times." },
        ],
      },
      {
        kind: "code",
        heading: "Two stacks side by side",
        code: "decode-string",
        notes: [
          { part: "num * 10", text: "builds counts with several digits, such as `10[a]`." },
          { part: "Cost", text: "grows with the length of the output, which can be far longer than the input." },
        ],
      },
      {
        kind: "text",
        heading: "The same saving, for sums",
        body: `In \`10 - (2 + 3)\`, the bracket pauses the outer sum. At \`(\`, push the total 10 and the sign minus, then start from 0. The inside comes to 5. At \`)\`, pop both: 10 − 5 = 5.`,
      },
      {
        kind: "code",
        heading: "One item, many pops",
        intro: "Asteroids in a row move right (positive) or left (negative). The number's size is the asteroid's size. When two meet, the smaller explodes, and equal sizes both do. For 3, 5, −4, −5 the result is 3.",
        code: "asteroids",
        notes: [
          { part: "The while", text: "lets one left-mover destroy several in a row. Each is pushed and popped at most once, so the total stays O(n)." },
          { part: "The test", text: "only fires when a left-mover meets a right-mover on top. Other pairs never collide." },
        ],
      },
      {
        kind: "text",
        heading: "Push positions to measure lengths",
        body: `**How long is the longest matching stretch** of \`)()())\`? Push positions, not brackets. Start with −1 on the stack, meaning a break just before the text.

Push the position of every \`(\`. At \`)\`, pop. If something is left, the matching stretch runs from just after the top to here, so its length is here minus top. If nothing is left, this \`)\` is a new break: push its position.

Position 0 is a new break. At position 2 the length is 2 − 0 = 2. At position 4 it is 4 − 0 = 4. Position 5 breaks again, so the answer is 4.`,
      },
      {
        kind: "check",
        question: "The stack holds 5, 10 and the next asteroid is −10. What is left?",
        options: ["5", "nothing", "5, 10, −10"],
        answer: 0,
        why: "The 10 and the −10 are equal, so both explode and the −10 stops there. It never reaches the 5.",
      },
      {
        kind: "list",
        heading: "Looks like a stack, but isn't needed or isn't enough",
        items: [
          "**One kind of bracket only.** A counter does the job: add for open, subtract for close, never go below zero, and end at zero.",
          "**Next bigger value for every position.** Keep the stack in sorted order: the monotonic stack.",
          "**The smallest item while pushing and popping.** Store the smallest so far next to each value.",
        ],
      },
    ],
  },
};
