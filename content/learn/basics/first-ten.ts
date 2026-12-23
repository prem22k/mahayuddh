import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "first-ten",
  title: "Your first ten questions",
  summary: "Ten free questions in a sensible order, with a way to work through them and to check your own code.",
  blocks: [
    {
      kind: "text",
      heading: "Learning to cycle",
      body: `Watching someone cycle doesn't teach your legs. You learn by wobbling, stopping and getting on again. Questions work the same way. You have the tools now, and these ten let you use them.

Each one is free and marked easy on LeetCode. Easy there doesn't mean you should see the answer at once. Getting stuck is the normal part.

Do them in the order given below. The early ones use loops and lists. Most of the later ones lean on one ready-made tool or on nodes.`,
    },
    {
      kind: "list",
      heading: "How to work each one",
      ordered: true,
      items: [
        "Read it twice. Say what comes in, what goes out and what the limits are.",
        "Work the example by hand.",
        "Write the plain answer first, even if it is slow.",
        "Test it, then ask where the same work is being done again.",
        "Stuck for 20 to 30 minutes with nothing new? Read a solution, close it, and write it yourself.",
        "Two days later, solve it again from a blank page.",
      ],
    },
    {
      kind: "code",
      heading: "Check your own code",
      intro: "Before you send an answer, run it on cases you can work out yourself. A small `check` function tells you which ones are right.",
      code: "check-largest",
      output: "PASS\nPASS\nPASS",
      notes: [
        { part: "check", text: "Compares what you got with what you wanted." },
        { part: "Three cases", text: "An ordinary one, the smallest one, and one with all values below zero." },
        { part: "v[0]", text: "Starting the best at 0 would fail the third case. Start with the first value instead." },
      ],
    },
    {
      kind: "text",
      heading: "When the site says no",
      body: `**Wrong Answer** means your code ran and gave something else. The site usually shows the input. Work that input by hand, then find where your code went a different way.

**Time Limit Exceeded** means the idea is too slow for the limits. Making lines shorter won't help. Count the steps and find a better tool.

**Runtime Error** means the program stopped part way. Look for a position outside the list, an empty stack, or a node that isn't there.

For Fizz Buzz you need to turn a number into text.

[cpp] Use \`to_string(n)\`.

[java] Use \`String.valueOf(n)\`.

[python] Use \`str(n)\`.

For Reverse Linked List the site has already made the node type, called \`ListNode\`. Its value is named \`val\` and its link \`next\`.`,
    },
    {
      kind: "check",
      question: "Your code passes the example but the site says Wrong Answer. What is the most useful next step?",
      options: ["Send it again", "Run the failing input by hand and compare", "Start over in another language"],
      answer: 1,
      why: "The failing input shows the case your idea missed. Sending the same code gives the same result.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Reading the solution after two minutes. You learn what it looks like, not how to find it.",
        "Printing the answer when the function should return it.",
        "Counting a question as done because you once saw it pass.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Write your own `smallest`, which returns the smallest value, and a `check`. Run them on 3, 9, 2, then on a single 7, then on -8, -3, -5.",
      hint: "Start the best value at the first item of the list, then compare each of the others.",
      code: "check-smallest",
      output: "PASS\nPASS\nPASS",
    },
  ],
  practice: [
    { title: "Fizz Buzz", href: "https://leetcode.com/problems/fizz-buzz/", note: "Loops and if, from Decisions and Loops." },
    { title: "Running Sum of 1d Array", href: "https://leetcode.com/problems/running-sum-of-1d-array/", note: "Keeping a total while walking a list, from Lists that grow." },
    { title: "Richest Customer Wealth", href: "https://leetcode.com/problems/richest-customer-wealth/", note: "A loop inside a loop over a grid, from Grids." },
    { title: "Find Numbers with Even Number of Digits", href: "https://leetcode.com/problems/find-numbers-with-even-number-of-digits/", note: "Counting digits, from While loops." },
    { title: "Contains Duplicate", href: "https://leetcode.com/problems/contains-duplicate/", note: "Asking if a value was seen, from Sets." },
    { title: "Valid Anagram", href: "https://leetcode.com/problems/valid-anagram/", note: "Counting letters, from Hash maps." },
    { title: "Two Sum", href: "https://leetcode.com/problems/two-sum/", note: "Looking up a partner, from Reading a question. Write it again from memory." },
    { title: "Best Time to Buy and Sell Stock", href: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/", note: "One walk, remembering the smallest so far, from Loops and Big O." },
    { title: "Valid Parentheses", href: "https://leetcode.com/problems/valid-parentheses/", note: "Last opened, first closed, from Stacks and queues." },
    { title: "Reverse Linked List", href: "https://leetcode.com/problems/reverse-linked-list/", note: "Changing next links, from Boxes that point to boxes." },
  ],
};
