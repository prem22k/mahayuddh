import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "which-tool",
  title: "Which tool to pick",
  summary: "Match what a task needs to the tool made for it, and join two tools when one is not enough.",
  blocks: [
    {
      kind: "text",
      heading: "Start with the question",
      body: `A carpenter doesn't begin with the hammer. They look at the job, then reach. Do the same here: before writing code, say in one plain sentence what you need to **ask** of your data, again and again.

"Has this number appeared already?" "Which came first?" "What is the biggest one left?" Each of those sentences points to one tool.

[cpp] All of these are in the STL.

[java] Most of these are Collections.

[python] All of these are built in or one import away.`,
    },
    {
      kind: "words",
      heading: "Need, tool and cost",
      items: [
        { word: "Keep values in order of arrival, reach any by position", meaning: "[cpp] A `vector`. Add at end and read by index O(1). Search O(n)." },
        { word: "Keep values in order of arrival, reach any by position", meaning: "[java] An `ArrayList`. Add at end and read by index O(1). Search O(n)." },
        { word: "Keep values in order of arrival, reach any by position", meaning: "[python] A `list`. Add at end and read by index O(1). Search O(n)." },
        { word: "Put them in order once", meaning: "[cpp] `sort`. O(n log n)." },
        { word: "Put them in order once", meaning: "[java] `Collections.sort`. O(n log n)." },
        { word: "Put them in order once", meaning: "[python] `sort` or `sorted`. O(n log n)." },
        { word: "Keep two or three values together", meaning: "[cpp] A `pair` or `tuple`. O(1) to read a part." },
        { word: "Keep two or three values together", meaning: "[java] A `record`. O(1) to read a part." },
        { word: "Keep two or three values together", meaning: "[python] A `tuple`. O(1) to read a part." },
        { word: "Have I seen this before?", meaning: "[cpp] An `unordered_set`. Add and ask O(1) on average." },
        { word: "Have I seen this before?", meaning: "[java] A `HashSet`. Add and ask O(1) on average." },
        { word: "Have I seen this before?", meaning: "[python] A `set`. Add and ask O(1) on average." },
        { word: "How many of each? Look up by name", meaning: "[cpp] An `unordered_map`. Store and look up O(1) on average." },
        { word: "How many of each? Look up by name", meaning: "[java] A `HashMap`. Store and look up O(1) on average." },
        { word: "How many of each? Look up by name", meaning: "[python] A `dict`. Store and look up O(1) on average." },
        { word: "Last in, first out: undo, back, brackets", meaning: "[cpp] A `stack`. Each O(1) on average." },
        { word: "Last in, first out: undo, back, brackets", meaning: "[java] An `ArrayDeque` with `push` and `pop`. Each O(1) on average." },
        { word: "Last in, first out: undo, back, brackets", meaning: "[python] A `list` with `append` and `pop`. Each O(1) on average." },
        { word: "First in, first out: a waiting line", meaning: "[cpp] A `queue`. Each O(1) on average." },
        { word: "First in, first out: a waiting line", meaning: "[java] An `ArrayDeque` with `add` and `remove`. Each O(1) on average." },
        { word: "First in, first out: a waiting line", meaning: "[python] A `deque`. Each O(1) on average." },
        { word: "Always the smallest or biggest next", meaning: "[cpp] A `priority_queue`. Add and take O(log n). Look O(1)." },
        { word: "Always the smallest or biggest next", meaning: "[java] A `PriorityQueue`. Add and take O(log n). Look O(1)." },
        { word: "Always the smallest or biggest next", meaning: "[python] A list used with `heapq`. Add and take O(log n). Look O(1)." },
        { word: "The nearest value to x, while values change", meaning: "[cpp] A `set` or `map`. Each O(log n)." },
        { word: "The nearest value to x, while values change", meaning: "[java] A `TreeSet` or `TreeMap`. Each O(log n)." },
        { word: "The nearest value to x, while values change", meaning: "[python] A sorted `list` with `bisect`. Search O(log n), adding O(n)." },
      ],
    },
    {
      kind: "text",
      heading: "Three questions to ask",
      body: `[cpp, java] **Do you need the order things arrived in?** Sets and maps built for speed don't promise it. A list, a stack and a queue do.

[python] **Do you need the order things arrived in?** A set doesn't promise it. A list, a stack and a queue do, and a dict keeps its keys in the order you added them.

**Do you look things up by position or by value?** Position means a list. By value or by name means a set or a map.

**Does the data keep changing while you ask?** If all of it is there from the start, sorting once is often enough. If new values keep coming, look at a heap or a sorted structure.

When a plain list and a loop are fast enough for the limit, use them. A simple answer that works beats a clever one you can't follow.`,
    },
    {
      kind: "check",
      question: "Customers are served in the order they arrive. Which tool holds the ones waiting?",
      options: ["A stack", "A queue", "A heap"],
      answer: 1,
      why: "First come, first served is a queue. A stack would serve the latest arrival first. A heap serves by size or urgency, not by arrival.",
    },
    {
      kind: "check",
      question: "You have a million words and want to know how often each one appears. What fits best?",
      options: ["A set", "A map from word to count", "A list, searched once for every word"],
      answer: 1,
      why: "A set remembers only whether a word appeared, not how often. Searching a list for every word is O(n²). A map does it in one pass.",
    },
    {
      kind: "code",
      heading: "Two tools together",
      intro: "Tokens are called in the order they arrive, but a token handed in twice must be served only once. One tool remembers, the other keeps the order.",
      code: "serve-once",
      output: "7\n3\n9",
      notes: [
        { part: "seen", text: "A set that answers \"already in line?\" at once." },
        { part: "line", text: "A queue that keeps arrival order. The set can't do that." },
        { part: "Cost", text: "Each token is handled a fixed number of times: O(n) time and O(n) memory." },
      ],
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Using a list to answer \"is it there?\" inside a long loop. That is O(n) every time.",
        "[cpp, java] Expecting a set or a fast map to remember the order of arrival.",
        "[python] Expecting a set to remember the order of arrival.",
        "Choosing the tool before you can say what you need to ask.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "The votes are coffee, tea, lassi, tea, coffee, tea. Print the drink with the most votes and how many it got.",
      hint: "Count with a map. Keep the best name so far while you count.",
      code: "vote-winner",
      output: "tea 3",
    },
  ],
};
