import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "reading-a-question",
  title: "Reading a question",
  summary: "Take one real practice question from the first read to a tested answer.",
  blocks: [
    {
      kind: "text",
      heading: "Read before you type",
      body: `A practice question is like an order slip: you check what is asked before you start cooking. Here is a well known one, **Two Sum**, in plain words.

*You are given a list of whole numbers and a target. Find the two numbers that add up to the target, and give back their positions. Exactly one such pair exists. You may not use the same box twice.*

*Limits: between 2 and 10,000 numbers. Each number is between minus a billion and a billion.*

*Example: numbers 4, 11, 7, 2 and target 9. Answer: 2 and 3.*

Now pull out four things. **What comes in:** a list and a number. **What goes out:** two positions, not two values. **Promises:** exactly one pair. **Limits:** up to 10,000 numbers.

Check the example by hand: the boxes at 2 and 3 hold 7 and 2, and 7 + 2 = 9. If you can't explain the example, read again.`,
    },
    {
      kind: "code",
      heading: "First, any answer that works",
      intro: "Try every pair. It is the plainest idea, so write it first.",
      code: "two-sum-slow",
      output: "2 3",
      notes: [
        { part: "j = i + 1", text: "`j` starts after `i`, so a box is never paired with itself and no pair is tried twice." },
        { part: "vector<int>", text: "[cpp] The function takes a vector and gives back a vector of two positions." },
        { part: "int[]", text: "[java] The function takes an array and gives back an array of two positions." },
        { part: "[i, j]", text: "[python] The function takes a list and gives back a list of two positions." },
        { part: "The last return", text: "[cpp] `{}` is an empty vector. This line is reached only if no pair exists, which the question rules out." },
        { part: "The last return", text: "[java] `new int[] {}` is an empty array. This line is reached only if no pair exists, which the question rules out." },
        { part: "The last return", text: "[python] `[]` is an empty list. This line is reached only if no pair exists, which the question rules out." },
        { part: "Cost", text: "10,000 numbers make about 50 million pairs: O(n²). That can pass here, but not with 100,000 numbers." },
      ],
    },
    {
      kind: "text",
      heading: "Find the repeated work",
      body: `While standing on the 2, you know exactly what its partner must be: 9 − 2 = 7. The only question is "did I pass a 7, and where?"

That is a look up by value, so use a map from number to position. One walk is enough.`,
    },
    {
      kind: "cells",
      caption: "One walk, remembering what has gone by. Target 9",
      cells: ["4", "11", "7", "2"],
      cellLabels: ["0", "1", "2", "3"],
      readouts: ["Partner needed", "Remembered"],
      steps: [
        { lit: [0], values: ["5", "nothing"], note: "4 needs a 5. Nothing is remembered, so keep 4 at position 0." },
        { lit: [1], values: ["-2", "4 at 0"], note: "11 needs -2. Not there. Keep 11." },
        { lit: [2], values: ["2", "4 at 0, 11 at 1"], note: "7 needs 2. Not there yet. Keep 7." },
        { lit: [2, 3], values: ["7", "4 at 0, 11 at 1, 7 at 2"], note: "2 needs 7, and 7 is remembered at position 2. Answer: 2 and 3." },
      ],
    },
    {
      kind: "code",
      heading: "The faster answer, tested",
      intro: "The second test has two equal numbers, a case that breaks careless code.",
      code: "two-sum-fast",
      output: "2 3\n0 1",
      notes: [
        { part: "need", text: "The partner that would reach the target." },
        { part: "Look first", text: "The number is stored only after the check, so it can't match itself." },
        { part: "Cost", text: "One walk: O(n) time on average, and O(n) memory for the map. You spent memory to save time." },
      ],
    },
    {
      kind: "text",
      heading: "Sending it in",
      body: `On LeetCode you don't write the start of the program. You get an empty function inside \`class Solution\`, and you fill it in. The site calls it with many tests you can't see.

[cpp] A \`class\` is much like the \`struct\` you have met. Here it only wraps your function. Put your lines inside \`vector<int> twoSum(vector<int>& nums, int target)\`. The \`&\` means you work on the original vector, not a copy.

[java] Put your lines inside \`public int[] twoSum(int[] nums, int target)\`, and add \`import java.util.*;\` at the top if a tool isn't found. The word \`public\` lets code outside the class, here the site, call your function.

[python] Put your lines inside \`def twoSum(self, nums, target):\`. The word \`self\` comes first because the function sits in a class.

Return the answer. Don't print it.`,
    },
    {
      kind: "check",
      question: "A question says the list can hold 100,000 numbers. You plan to try every pair. What should you expect?",
      options: ["It passes comfortably", "It is likely too slow", "It gives wrong answers"],
      answer: 1,
      why: "100,000 numbers make about 5,000 million pairs. The answers would be right, but they would arrive too late.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Giving back the values when positions were asked for.",
        "Testing only the example. Also try the smallest list, equal numbers and negative numbers.",
        "Skipping the limits. They tell you how slow your idea is allowed to be.",
        "Writing the clever version before you can say the plain one.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "A smaller question: print yes if any two numbers add up to 10, else no. Test it with 8, 5, 1, 9 and with a single 5.",
      hint: "You don't need positions, so a set is enough. Check for the partner before you add the number.",
      code: "pair-exists",
      output: "yes\nno",
    },
  ],
  practice: [{ title: "Two Sum", href: "https://leetcode.com/problems/two-sum/", note: "The question worked in this lesson." }],
};
