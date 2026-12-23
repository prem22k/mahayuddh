import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "sorted-maps",
  title: "Staying in order",
  summary: "Keep values in order while they keep changing, and find the nearest one to a number.",
  blocks: [
    {
      kind: "text",
      heading: "The next bus",
      body: `Buses leave at 700, 815, 930 and 1045 (read these as times: 9:30 is 930). You arrive at 900. There is no bus at 900, so what you want is the first one **at or after** 900.

A set tells you only yes or no for an exact value. A heap gives only the smallest or the biggest. For "the nearest one to this", you need values that stay in order.

[cpp] The STL has \`set\` and \`map\`, without the word \`unordered\`. They keep their keys sorted at all times.

[java] The Collections have \`TreeSet\` and \`TreeMap\`. They keep their keys sorted at all times.

[python] There is **no built-in** set or map that stays sorted. The usual way is an ordinary list that you keep sorted, searched with \`bisect\`. Finding is quick, but putting a new value into the list is O(n), because later values must shift.`,
    },
    {
      kind: "words",
      heading: "What you can ask",
      items: [
        { word: "Make one", meaning: "[cpp] `set<int> s;` or `map<int, string> m;` Needs `<set>` or `<map>`." },
        { word: "Make one", meaning: "[java] `TreeSet<Integer> s = new TreeSet<>();` or `TreeMap<Integer, String> m = new TreeMap<>();` Needs `import java.util.TreeSet;` or `TreeMap`." },
        { word: "Make one", meaning: "[python] `s = []` A list you keep sorted. Needs `import bisect`." },
        { word: "Add", meaning: "[cpp] `s.insert(5);` or `m[5] = \"tea\";`" },
        { word: "Add", meaning: "[java] `s.add(5);` or `m.put(5, \"tea\");`" },
        { word: "Add", meaning: "[python] `bisect.insort(s, 5)` puts 5 in its right place. It keeps repeats, so check first if you want none." },
        { word: "Remove", meaning: "[cpp] `s.erase(5);`" },
        { word: "Remove", meaning: "[java] `s.remove(5);`" },
        { word: "Remove", meaning: "[python] `s.remove(5)` takes the value 5 out, in O(n). It stops with an error if there is no 5." },
        { word: "Smallest, biggest", meaning: "[cpp] `*s.begin()` and `*s.rbegin()`" },
        { word: "Smallest, biggest", meaning: "[java] `s.first()` and `s.last()`. For a map, `firstKey()` and `lastKey()`." },
        { word: "Smallest, biggest", meaning: "[python] `s[0]` and `s[-1]`" },
        { word: "At or after x", meaning: "[cpp] `s.lower_bound(x)`. It equals `s.end()` when there is none." },
        { word: "At or after x", meaning: "[java] `s.ceiling(x)`, or `m.ceilingKey(x)` for a map. It gives `null` when there is none." },
        { word: "At or after x", meaning: "[python] `i = bisect.bisect_left(s, x)`, then `s[i]`. When there is none, `i` equals `len(s)`." },
        { word: "At or before x", meaning: "[cpp] `auto it = s.upper_bound(x);` If `it == s.begin()` there is none. If not, step back with `it--` and read `*it`." },
        { word: "At or before x", meaning: "[java] `s.floor(x)`, or `m.floorKey(x)`. It gives `null` when there is none." },
        { word: "At or before x", meaning: "[python] `j = bisect.bisect_right(s, x) - 1`, then `s[j]`. When there is none, `j` is -1." },
      ],
    },
    {
      kind: "cells",
      caption: "Finding the first bus at or after 900",
      cells: ["700", "815", "930", "1045"],
      readouts: ["Still possible", "Answer"],
      steps: [
        { values: ["all four", "?"], note: "The times are in order, so you can halve, as in the number guessing game." },
        { lit: [2], values: ["all four", "?"], note: "Look at the middle: 930 is at or after 900. It could be the answer, or something earlier could be." },
        { lit: [1], done: [3], values: ["first three", "?"], note: "Look at 815. It is before 900, so it and everything left of it is too early." },
        { lit: [2], done: [0, 1, 3], values: ["only 930", "930"], note: "Only 930 is left. Each look halved the choice, so this is O(log n)." },
      ],
    },
    {
      kind: "code",
      heading: "The next bus in code",
      code: "next-bus",
      output: "930\n815\nno bus",
      notes: [
        { part: "lower_bound", text: "[cpp] Gives a marker on one entry, called an **iterator**. `*ahead` reads the value there. `auto` lets C++ work out the marker's long type name." },
        { part: "behind--", text: "[cpp] `upper_bound` marks the first value bigger than 900. One step back is the last value at or before it. If it was already at `begin`, you must not step back." },
        { part: "ceiling and floor", text: "[java] Hand you the value itself, or `null`. Store it in an `Integer`, not an `int`, when there may be none." },
        { part: "bisect_left", text: "[python] Gives a position, not a value. Check it is inside the list before reading." },
      ],
    },
    {
      kind: "code",
      heading: "Names kept in time order",
      intro: "A map works the same way, with a value hanging on each key. These bookings are added out of order.",
      code: "bookings",
      output: "900 Asha\n1130 Meena\n1400 Ravi\nnext: Meena",
      notes: [
        { part: "Looping", text: "[cpp, java] The keys come out smallest first, whatever order they were added in. You can depend on this." },
        { part: "next->second", text: "[cpp] `->first` is the key at the marker and `->second` its value." },
        { part: "sorted(booked)", text: "[python] Gives a sorted list of the keys. The dict still holds the names." },
        { part: "Cost", text: "[cpp, java] Adding, removing and finding are each O(log n). A hash map is quicker on average, so use this one only when you need the order." },
        { part: "Cost", text: "[python] Sorting once is O(n log n) and each search is O(log n). Adding to a sorted list is O(n), so it is slow if you add very often." },
      ],
    },
    {
      kind: "check",
      question: "The values are 10, 20 and 30. What is the first value at or after 20, and the last at or before 25?",
      options: ["30 and 20", "20 and 20", "20 and 30"],
      answer: 1,
      why: "\"At or after 20\" includes 20 itself. \"At or before 25\" looks downwards, so it is 20, not 30.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Forgetting the case where there is no such value.",
        "[cpp] Reading `*s.end()`. It marks the spot after the last value, and there is nothing there.",
        "[cpp] Using `lower_bound(s.begin(), s.end(), x)` on a set. It works, but it is O(n). Call `s.lower_bound(x)`.",
        "[java] Writing `int x = s.ceiling(99);` when nothing is that big. The program stops with an error.",
        "[python] Using `bisect` on a list that isn't sorted. There is no error, only a wrong answer.",
        "[python] Reading `s[j]` when `j` is -1. You get the last value.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Start with the scores 41, 18, 77 and 56, kept in order. Add 9, remove 77, then print the smallest and the biggest.",
      hint: "After each change the order is kept for you, so read the two ends.",
      code: "low-and-high",
      output: "9\n56",
    },
  ],
};
