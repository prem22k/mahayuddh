import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro:
      "A computer stores every number as a row of tiny on and off switches. This lesson explains those switches from nothing, and uses them to find the one thing that has no partner.",
    blocks: [
      {
        kind: "text",
        heading: "The dancer with no partner",
        body: `At a dance class, partners wear tags with the same number. The teacher reads the tags as people walk in: 5, 3, 6, 3, 5.

Everyone has a partner except one person. **Which number appears only once?**

The slow way: for each tag, look through all the others for a match. With 1,000 dancers that is about a million looks. You could also write every number on paper and cross off pairs, but then the paper grows with the class.`,
      },
      {
        kind: "text",
        heading: "Numbers made of switches",
        body: `Picture four switches in a row. Each has a fixed worth: **8, 4, 2 and 1**, from left to right. To show a number, turn on the switches that add up to it. Write 1 for on and 0 for off.

5 is 4 + 1, so it is \`0101\`.
3 is 2 + 1, so it is \`0011\`.
6 is 4 + 2, so it is \`0110\`.

Writing numbers this way is called **binary**. One switch, a single 0 or 1, is called a **bit**. Four bits can show anything from 0 (\`0000\`) to 15 (\`1111\`).`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Start with all four switches off. For each tag, **flip** every switch where the tag has a 1. Flip means off becomes on, and on becomes off.

Flipping the same switch twice puts it back. So a tag read twice changes nothing overall, even if other tags came in between. After all tags, the switches show only the one without a partner.

You remember four switches, however many dancers walk in.`,
      },
      {
        kind: "cells",
        caption: "Flipping switches for 5, 3, 6, 3, 5",
        cells: ["0", "0", "0", "0"],
        cellLabels: ["8", "4", "2", "1"],
        readouts: ["Tag read", "Shows"],
        steps: [
          { values: ["none", "0"], note: "All switches are off. That is 0." },
          { cells: ["0", "1", "0", "1"], lit: [1, 3], values: ["5", "5"], note: "Tag 5 is 0101. Flip the 4 and the 1." },
          { cells: ["0", "1", "1", "0"], lit: [2, 3], values: ["3", "6"], note: "Tag 3 is 0011. The 2 turns on and the 1 turns off." },
          { cells: ["0", "0", "0", "0"], lit: [1, 2], values: ["6", "0"], note: "Tag 6 is 0110. Both flip off. Zero for now, and that is fine." },
          { cells: ["0", "0", "1", "1"], lit: [2, 3], values: ["3", "3"], note: "Tag 3 again. This undoes its first visit." },
          { cells: ["0", "1", "1", "0"], lit: [1, 3], values: ["5", "6"], note: "Tag 5 again. The switches show 0110, which is 6. Tag 6 has no partner." },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          { word: "XOR", meaning: "The flipping step, said \"ex or\" and written `^`. It puts a 1 where the two numbers differ and a 0 where they match." },
          { word: "Variable", meaning: "A name for a value you want to remember, like `left`." },
          { word: "List", meaning: "Values written in order." },
          { word: "Loop", meaning: "A way to repeat the same step, once for each tag." },
          { word: "Function", meaning: "A named set of steps that takes something in and gives an answer back." },
        ],
      },
      {
        kind: "code",
        heading: "The switches in code",
        intro: "The computer already stores numbers in binary, so you do not convert anything.",
        code: "odd-tag",
        notes: [
          { part: "left = 0", text: "is all switches off." },
          { part: "The loop", text: "takes the tags one at a time." },
          { part: "left ^ tag", text: "flips the switches of `left` wherever `tag` has a 1." },
          { part: "return left", text: "gives back the number with no partner." },
        ],
      },
      {
        kind: "check",
        question: "What is 6 ^ 3? Remember that 6 is 0110 and 3 is 0011.",
        options: ["9", "5", "2"],
        answer: 1,
        why: "Compare place by place: they differ at the 4 and the 1, giving 0101, which is 5. 9 comes from ordinary adding. 2 is what you get by keeping only the places where both have a 1.",
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The dance class is one question. Others use switches the same way. Three steps stay, and you choose two things.",
        same: [
          "Decide what each switch means.",
          "Change the switches as each thing arrives.",
          "Read the answer from the switches.",
        ],
        decide: ["What a switch means", "How it changes"],
        rows: [
          { question: "Which dance tag has no partner?", picks: ["part of a tag number", "flip it wherever the tag has a 1"] },
          { question: "Which lamps are on after a list of button presses?", picks: ["one lamp, on or off", "a press flips that lamp"] },
          { question: "Which toppings has anyone at the table asked for?", picks: ["one topping, wanted or not", "a request turns it on, and on stays on"] },
        ],
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "Everything appears exactly twice, except one.",
          "It asks you to use only a tiny, fixed amount of memory.",
          "It talks about binary, bits, or switching things on and off.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Reading `^` as \"to the power of\". In these languages it means XOR.",
          "Using this when some things appear three times. Three flips leave the switch flipped.",
          "Using it when two things have no partner. You get the two mixed together.",
        ],
      },
    ],
  },

  intermediate: {
    intro:
      "The steps every bit question shares, the five operators, and a step that removes one 1 at a time.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "Every bit question has the same three steps. What differs is what a bit stands for, what you do to it, and how you read the answer.",
        same: [
          "**Name the bits.** Say what one 0 or 1 means.",
          "**Apply.** Change or test a number with bit operators, one item or one bit at a time.",
          "**Read.** Turn the final bits into the answer.",
        ],
        decide: ["A bit means", "Step", "Answer"],
        rows: [
          { question: "How many 1 bits does a number have?", picks: ["one 1 to count", "remove the lowest 1 until none is left", "the number of turns"] },
          { question: "Which number has no twin?", picks: ["odd or even count of 1s", "XOR every number together", "the total"] },
          { question: "How many 1 bits in each number from 0 to n?", picks: ["one 1 to count", "take the count of the number shifted right, add the last bit", "the whole list"] },
          { question: "Longest set of words with no shared letter", picks: ["one letter is used", "join two masks only if their AND is 0", "the most 1s in a mask"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `Take the first question in that table. **How many 1 bits does 44 have?**

In **binary**, each place is worth twice the one to its right: 32, 16, 8, 4, 2, 1. Since 44 is 32 + 8 + 4, it is written \`101100\`. The answer is 3. A whole number in C++ or Java is usually 32 such **bits**.`,
      },
      {
        kind: "list",
        heading: "The five operators",
        items: [
          "`a & b` **and**: 1 only where both have a 1. `6 & 3` is 2.",
          "`a | b` **or**: 1 where either has a 1. `6 | 3` is 7.",
          "`a ^ b` **xor**: 1 where they differ. `6 ^ 3` is 5.",
          "`a << 1` shifts every bit one place left, which doubles: `5 << 1` is 10.",
          "`a >> 1` shifts right, which halves and rounds down: `5 >> 1` is 2.",
        ],
      },
      {
        kind: "text",
        heading: "Remove the lowest 1",
        body: `You could test all 32 places one by one. There is a shortcut.

Subtract 1 from a number. The lowest 1 turns into 0, and every 0 below it turns into 1. Everything above stays. So \`n & (n - 1)\` keeps the upper part and wipes out exactly that lowest 1.

Do it until n is 0, and count the turns. You take one turn per 1 bit.`,
      },
      {
        kind: "cells",
        caption: "Removing the 1 bits of 44",
        cells: ["1", "0", "1", "1", "0", "0"],
        cellLabels: ["32", "16", "8", "4", "2", "1"],
        readouts: ["n", "n - 1", "Count"],
        steps: [
          { values: ["44", "43", "0"], note: "Start with 101100." },
          { cells: ["1", "0", "1", "0", "0", "0"], lit: [3], values: ["40", "39", "1"], note: "44 & 43 removes the 1 worth 4." },
          { cells: ["1", "0", "0", "0", "0", "0"], lit: [2], values: ["32", "31", "2"], note: "40 & 39 removes the 1 worth 8." },
          { cells: ["0", "0", "0", "0", "0", "0"], lit: [0], values: ["0", "stop", "3"], note: "32 & 31 removes the last 1. n is 0, so the answer is 3." },
        ],
      },
      {
        kind: "code",
        heading: "Counting the 1 bits",
        code: "count-bits",
        notes: [
          { part: "n &= n - 1", text: "is short for `n = n & (n - 1)`." },
          { part: "0xFFFFFFFF", text: "[python] is 32 ones. Python numbers have no fixed width, so this keeps the same 32 bits other languages see, and a negative number cannot loop for ever." },
          { part: "Time", text: "is at most 32 turns, a fixed limit." },
        ],
      },
      {
        kind: "check",
        question: "A number n is above 0 and n & (n - 1) equals 0. What do you know?",
        options: ["n is even", "n has exactly one 1 bit, so it is a power of two", "n is 1"],
        answer: 1,
        why: "Removing the lowest 1 left nothing, so there was only one. That covers 1, 2, 4, 8 and so on. Being even is not enough: 6 gives 4.",
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: "**Find how many 1 bits each number from 0 to 5 has.** Shifting right by 1 drops the last bit, and leaves a smaller number you have already counted. So the count of 5 (`101`) is the count of 2 (`10`), which is 1, plus its last bit, 1. That makes 2. The whole list is 0, 1, 1, 2, 1, 2.",
      },
      {
        kind: "text",
        heading: "A number as a set",
        body: `Give each of 3 fruits its own bit: apple is worth 1, banana 2, mango 4. Their places are numbered 0, 1 and 2 from the right. The number 5 is \`101\`, so it means apple and mango. Such a number is called a **mask**.

Test a fruit at place i with \`(mask >> i) & 1\`. Add it with \`mask | (1 << i)\`. Counting from 0 to 7 lists every possible basket.`,
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Ask what facts you need. Yes or no facts, or odd or even counts, fit in bits.",
          "Say what bit i means.",
          "Pick the operator: AND to test, OR to add, XOR to flip.",
          "Ask how the answer reads from the final number.",
          "Check the edges: 0, negative numbers, and the top bit.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "[cpp, java] Writing `x & 1 == 0`. It is read as `x & (1 == 0)`: C++ always gets 0, and Java refuses to compile it. Add brackets.",
          "Using `>>` on a negative Java number and expecting zeros on the left. Use `>>>`.",
          "Shifting `1 << 31` in a signed C++ int. Use an unsigned or 64-bit type.",
        ],
      },
    ],
  },

  advanced: {
    intro:
      "Why XOR cancels pairs, how to separate two unpaired numbers, what to do when items come in threes, and how to try every subset.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "The stretch questions keep the same steps. The work is in choosing what a bit means.",
        same: [
          "Name the bits.",
          "Apply bit operations.",
          "Read the answer.",
        ],
        decide: ["A bit means", "Step", "Answer"],
        rows: [
          { question: "Add without the plus sign", picks: ["part of the value", "XOR for the digits, AND shifted left for the carry", "the XOR part, once no carry is left"] },
          { question: "Longest text with every vowel an even number of times", picks: ["a vowel seen an odd number of times", "flip it, and note where each mask first appeared", "the longest gap between equal masks"] },
          { question: "Largest XOR of two numbers", picks: ["part of the value, from the top", "try to keep a 1 in each place", "the best that some pair reaches"] },
          { question: "Shortest walk that touches every dot", picks: ["a dot already visited", "turn on the dot you move to", "the first walk with all bits on"] },
        ],
      },
      {
        kind: "text",
        heading: "Why order does not matter",
        body: `Look at one bit place across all the numbers. XOR ends with 1 there exactly when an **odd** number of them had a 1. Counting does not care about order, so XOR does not either. A pair adds 0 or 2 to the count, never changing odd to even.

That also shows the limit: XOR only knows odd or even. For 2, 2, 2, 5 it gives 7, not 5, because three copies of 2 count as odd.`,
      },
      {
        kind: "text",
        heading: "Two numbers without a partner",
        body: `**In 1, 2, 1, 3, 2, 5, find the two that appear once.**

XOR of everything gives 3 ^ 5, which is 6, or \`110\`. A 1 marks a place where the two differ. Take the lowest such place, worth 2, using \`x & -x\`. This works because \`-x\` is x with every bit flipped, plus 1, so the two agree only at the lowest 1.

Now XOR only the numbers that have that bit. Both copies of a pair fall on the same side, and 3 and 5 fall on opposite sides.`,
      },
      {
        kind: "cells",
        caption: "XOR only the numbers with the 2 bit",
        cells: ["1", "2", "1", "3", "2", "5"],
        readouts: ["Number", "Group XOR"],
        steps: [
          { lit: [0], values: ["001", "000"], note: "1 lacks the 2 bit. Leave it out." },
          { lit: [1], values: ["010", "010"], note: "2 has it. Take it in." },
          { lit: [3], done: [1], values: ["011", "001"], note: "After skipping the second 1, take 3." },
          { lit: [4], done: [1, 3], values: ["010", "011"], note: "The second 2 cancels the first. What is left is 3." },
          { lit: [5], done: [1, 3, 4], values: ["101", "011"], note: "5 lacks the bit. The group holds 3, and 6 ^ 3 gives the other one, 5." },
        ],
      },
      {
        kind: "code",
        heading: "Split and XOR again",
        code: "two-singles",
        notes: [
          { part: "low", text: "is one bit where the two answers differ." },
          { part: "both ^ a", text: "recovers the second number." },
          { part: "C++ note", text: "do `x & -x` on an unsigned type, because negating the smallest int overflows." },
        ],
      },
      {
        kind: "text",
        heading: "When copies come in threes",
        body: `If every number appears three times except one, go bit by bit. For each of the 32 places, count how many numbers have a 1 there, and keep the remainder after dividing by 3. Triples vanish, and the remainders spell the lonely number. It takes 32 passes and no table.

[python] A negative lonely number comes out as a big positive one. If place 31 ends up as 1, subtract \`1 << 32\`.`,
      },
      {
        kind: "text",
        heading: "Trying every subset",
        body: `**How many ways can you pick from 3, 2, 5 so that the OR of the picks is as large as possible?** The largest is 7.

With n items, each mask from 1 to 2^n − 1 is one non-empty pick. Here masks 1 to 7 give the ORs 3, 2, 3, 5, 7, 7, 7, so the answer is 3. The count of masks doubles with each item, so this suits about 20 items, not 60.`,
      },
      {
        kind: "code",
        heading: "Masks as subsets",
        code: "subset-masks",
        notes: [
          { part: "Starting at 1", text: "skips the empty pick." },
          { part: "Time", text: "is O(n · 2^n): every mask checks every item." },
        ],
      },
      {
        kind: "check",
        question: "Exactly one number appears twice and all others once. Does XOR of the array alone find the doubled one?",
        options: ["Yes", "No, it gives the XOR of all the single ones", "Only if the array is sorted"],
        answer: 1,
        why: "The pair cancels and everything else is mixed together. If you know the full set of values, XOR those in too: then only the doubled one survives.",
      },
      {
        kind: "text",
        heading: "Carries, masks and states",
        body: "**Add 5 and 3.** XOR gives `110`, the sum without carrying. AND gives `001`, the places that carry; shift it left to `010`. Repeat with 6 and 2, then 4 and 4, then 0 and 8. No carry is left, so the answer is 8.\n\n[python] Cut to 32 bits with `& 0xFFFFFFFF` each time.\n\n**Vowels.** Flip a vowel's bit each time you read it. A piece has all vowels even exactly when the mask before it equals the mask at its end. So note where each mask first appears, with 0 noted before the text.\n\n**Largest XOR of 3, 10, 5.** A higher place is worth more than all lower ones together, so settle places from the top. Try to make `1000`: you need two top parts that XOR to it. 10 and 3 do. Then try `1100`: the top parts of 10 and 5 give it. In the end 15 is reached, from 10 and 5.\n\n**Visiting every dot.** A state is the dot you stand on and a mask of dots seen. Explore all walks of length 0, then 1, then 2, starting everywhere. Never repeat a state. The first mask with all bits on is the shortest.",
      },
      {
        kind: "list",
        heading: "Looks like this, but isn't",
        items: [
          "**Copies in no neat pattern, or you need the counts:** use a map of counts.",
          "**Too many items for every subset:** look for dynamic programming, or backtracking that cuts branches early.",
        ],
      },
    ],
  },
};
