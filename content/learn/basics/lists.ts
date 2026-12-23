import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "lists",
  title: "A row that can grow",
  summary: "Keep a row whose length changes: add to it, remove from it, and know which of these is slow.",
  blocks: [
    {
      kind: "text",
      heading: "A guest list",
      body: `You're noting who arrives at a party. You don't know whether 8 people will come or 80.

[cpp, java] An array wants its size at the start, so it doesn't fit.

You want a row that gets longer when you add something and shorter when you take something away. In this course we call that a **list**.

Reading and changing work as with arrays: each box has an index, starting at 0.

[cpp] All three languages come with such a row ready made. Yours is called \`vector\`. It belongs to a family of ready-made tools called the **STL**, which most of the next lessons are about.

[java] All three languages come with such a row ready made. Yours is called \`ArrayList\`. It belongs to a family of ready-made tools called **Collections**, which most of the next lessons are about.

[python] You've already met the tool for this: the \`list\`. It can do more than you've seen so far. It's the first of several ready-made tools in the next lessons.`,
    },
    {
      kind: "words",
      heading: "What a list can do",
      items: [
        { word: "Make an empty one", meaning: "[cpp] `vector<int> runs;` An empty list of whole numbers. Put `#include <vector>` at the top." },
        { word: "Make an empty one", meaning: "[java] `ArrayList<Integer> runs = new ArrayList<>();` An empty list of whole numbers. Put `import java.util.ArrayList;` at the top." },
        { word: "Make an empty one", meaning: "[python] `runs = []` An empty list." },
        { word: "Add at the end", meaning: "[cpp] `runs.push_back(5);` Puts 5 after the last value." },
        { word: "Add at the end", meaning: "[java] `runs.add(5);` Puts 5 after the last value." },
        { word: "Add at the end", meaning: "[python] `runs.append(5)` Puts 5 after the last value." },
        { word: "Remove the last", meaning: "[cpp] `runs.pop_back();` Throws the last value away. It gives nothing back." },
        { word: "Remove the last", meaning: "[java] `runs.remove(runs.size() - 1);` Removes the last value and hands it to you." },
        { word: "Remove the last", meaning: "[python] `runs.pop()` Removes the last value and hands it to you." },
        { word: "How many", meaning: "[cpp] `runs.size()` The number of values." },
        { word: "How many", meaning: "[java] `runs.size()` The number of values." },
        { word: "How many", meaning: "[python] `len(runs)` The number of values." },
        { word: "Read or change", meaning: "[cpp] `runs[2]` reads box 2. `runs[2] = 8;` changes it." },
        { word: "Read or change", meaning: "[java] `runs.get(2)` reads box 2. `runs.set(2, 8);` changes it." },
        { word: "Read or change", meaning: "[python] `runs[2]` reads box 2. `runs[2] = 8` changes it." },
        { word: "Look at the last", meaning: "[cpp] `runs.back()` The last value, left where it is." },
        { word: "Look at the last", meaning: "[java] `runs.get(runs.size() - 1)` The last value, left where it is." },
        { word: "Look at the last", meaning: "[python] `runs[-1]` The last value, left where it is." },
        { word: "Insert at the front", meaning: "[cpp] `runs.insert(runs.begin(), 9);` Slow, as you'll see." },
        { word: "Insert at the front", meaning: "[java] `runs.add(0, 9);` Slow, as you'll see." },
        { word: "Insert at the front", meaning: "[python] `runs.insert(0, 9)` Slow, as you'll see." },
        { word: "A grid of lists", meaning: "[cpp] `vector<vector<int>> grid(3, vector<int>(4, 0));` 3 rows of 4 zeros." },
        { word: "A grid of lists", meaning: "[java] `ArrayList<ArrayList<Integer>> grid = new ArrayList<>();` then add one list per row with `grid.add(new ArrayList<>());`." },
        { word: "A grid of lists", meaning: "[python] `grid = [[0] * 4 for i in range(3)]` 3 rows of 4 zeros." },
      ],
    },
    {
      kind: "cells",
      caption: "A list growing and shrinking",
      cells: ["12", "7", "25", "", ""],
      readouts: ["Length"],
      steps: [
        { values: ["3"], note: "The list holds three scores. The empty boxes are only room in the picture." },
        { cells: ["12", "7", "25", "3", ""], lit: [3], values: ["4"], note: "Add 3 at the end. Nothing else has to move." },
        { cells: ["12", "7", "25", "", ""], values: ["3"], note: "Remove the last. Again nothing else moves." },
        { cells: ["12", "12", "7", "25", ""], lit: [1, 2, 3], values: ["3"], note: "To insert 9 at the front, every score first shifts one box to the right." },
        { cells: ["9", "12", "7", "25", ""], lit: [0], values: ["4"], note: "Only now is box 0 free for the 9." },
      ],
    },
    {
      kind: "text",
      heading: "Why the front is slow",
      body: `Think of people on a bench. Someone joining at the far end just sits. Someone who insists on the first place makes everyone shift.

So adding or removing at the end is O(1) on average. (Now and then the list runs out of room and moves to a bigger space, but that is rare enough not to matter.) Inserting at the front is O(n). Do it n times in a loop and you've written O(n²) without seeing a second loop.`,
    },
    {
      kind: "code",
      heading: "The same steps in code",
      code: "growing-row",
      output: "4\n9\n12\n7\n25",
      notes: [
        { part: "push_back, pop_back", text: "[cpp] Work at the end of the vector, the cheap end." },
        { part: "for (int score : runs)", text: "[cpp] A new shape of loop. It hands you each value in turn, with no index." },
        { part: "vector<int>", text: "[cpp] The type between `<` and `>` says what the list holds." },
        { part: "Given to a function", text: "[cpp] The function gets a copy, so its changes are lost. Write `vector<int>& runs` to hand over the list itself." },
        { part: "add and remove", text: "[java] `add` with one value puts it at the end. With two, the first is the index." },
        { part: "for (int score : runs)", text: "[java] A new shape of loop. It hands you each value in turn, with no index." },
        { part: "ArrayList<Integer>", text: "[java] `Integer` is a whole number wrapped up so that a list can hold it. Java won't accept `<int>` here, and converts between the two for you." },
        { part: "== on Integer", text: "[java] A trap. If two `Integer` values are both 1000, `a == b` can be false, because it asks whether they are the same wrapped object. Use `a.equals(b)`. For small numbers `==` happens to work, which hides the mistake." },
        { part: "Given to a function", text: "[java] The function gets your list itself, so its changes stay." },
        { part: "append and pop", text: "[python] Work at the end of the list, the cheap end." },
        { part: "for score in runs", text: "[python] A new shape of loop. It hands you each value in turn, with no index." },
        { part: "Given to a function", text: "[python] The function gets your list itself, so its changes stay." },
      ],
    },
    {
      kind: "check",
      question: "An empty list gets 4 added at the end, then 6 added at the end, then 8 inserted at the front, then the last one removed. What is left?",
      options: ["4, 6", "8, 4", "6, 8"],
      answer: 1,
      why: "After the two adds it's 4, 6. Inserting 8 at the front gives 8, 4, 6. Removing the last takes the 6. 4, 6 would mean the newest value was removed, but remove-last cares about position, not age.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Changing box 0 of an empty list. There is no box 0 yet. Add first.",
        "[cpp] Removing from an empty vector. Anything can happen, with no error message.",
        "[java, python] Removing from an empty list. The program stops with an error.",
        "[java] Writing `runs.remove(3)` to remove the value 3. It removes what is at index 3.",
        "Inserting at the front inside a long loop, when adding at the end would do.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "From the marks 62, 28, 90, 31 and 45, build a new list of the ones that are 35 or more. Print how many there are, then each one.",
      hint: "Start with an empty list. Loop over the marks and add at the end when the mark passes.",
      code: "pass-marks",
      output: "3\n62\n90\n45",
    },
  ],
  practice: [{ title: "Running Sum of 1d Array", href: "https://leetcode.com/problems/running-sum-of-1d-array/", note: "Build a new row, one total at a time." }],
};
