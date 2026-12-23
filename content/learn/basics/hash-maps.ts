import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "hash-maps",
  title: "Looking things up by name",
  summary: "Store a value under a name of your choosing, find it again at once, and count things.",
  blocks: [
    {
      kind: "text",
      heading: "The price board",
      body: `A tea stall's board says: tea 20, bun 15. To find the price of a bun, you look for the word bun. Nobody remembers that bun is "item number 1".

A list finds things by position. A **map** finds them by name. You store pairs: a **key**, which is what you look up (bun), and a **value**, which is what you get back (15). Each key appears only once.

[cpp] Yours is called \`unordered_map\`, part of the STL.

[java] Yours is called \`HashMap\`, one of the Collections.

[python] Yours is called \`dict\`, short for dictionary.

This kind is known as a **hash map**. It turns each key into a number that says where to keep it. So it goes almost straight to the right place instead of reading every entry: about O(1) for each lookup, on average.`,
    },
    {
      kind: "words",
      heading: "What a map can do",
      items: [
        { word: "Make an empty one", meaning: "[cpp] `unordered_map<string, int> price;` Text keys, whole number values. Needs `#include <unordered_map>`." },
        { word: "Make an empty one", meaning: "[java] `HashMap<String, Integer> price = new HashMap<>();` Text keys, whole number values. Needs `import java.util.HashMap;`." },
        { word: "Make an empty one", meaning: "[python] `price = {}` An empty dict." },
        { word: "Store or replace", meaning: "[cpp] `price[\"tea\"] = 20;` Saves 20 under `tea`." },
        { word: "Store or replace", meaning: "[java] `price.put(\"tea\", 20);` Saves 20 under `tea`." },
        { word: "Store or replace", meaning: "[python] `price[\"tea\"] = 20` Saves 20 under `tea`." },
        { word: "Look up", meaning: "[cpp] `price[\"tea\"]` The value under `tea`." },
        { word: "Look up", meaning: "[java] `price.get(\"tea\")` The value under `tea`." },
        { word: "Look up", meaning: "[python] `price[\"tea\"]` The value under `tea`." },
        { word: "Is the key there?", meaning: "[cpp] `price.count(\"tea\")` 1 if yes, 0 if no." },
        { word: "Is the key there?", meaning: "[java] `price.containsKey(\"tea\")` true or false." },
        { word: "Is the key there?", meaning: "[python] `\"tea\" in price` True or False." },
        { word: "Look up with a backup", meaning: "[java] `price.getOrDefault(\"tea\", 0)` The value, or 0 if the key is missing." },
        { word: "Look up with a backup", meaning: "[python] `price.get(\"tea\", 0)` The value, or 0 if the key is missing." },
        { word: "Remove a key", meaning: "[cpp] `price.erase(\"tea\");`" },
        { word: "Remove a key", meaning: "[java] `price.remove(\"tea\");`" },
        { word: "Remove a key", meaning: "[python] `del price[\"tea\"]`" },
        { word: "How many keys", meaning: "[cpp] `price.size()`" },
        { word: "How many keys", meaning: "[java] `price.size()`" },
        { word: "How many keys", meaning: "[python] `len(price)`" },
        { word: "Go through all", meaning: "[cpp] `for (pair<string, int> e : price)` then read `e.first` and `e.second`." },
        { word: "Go through all", meaning: "[java] `for (String key : price.keySet())` then read `price.get(key)`." },
        { word: "Go through all", meaning: "[python] `for key, value in price.items():`" },
      ],
    },
    {
      kind: "code",
      heading: "A price board in code",
      code: "price-list",
      output: "25\n2\nno cake",
      notes: [
        { part: "Storing twice", text: "Saving under `tea` again replaces 20 with 25. The map still has 2 keys." },
        { part: "A missing key", text: "[cpp] `price[\"cake\"]` quietly adds `cake` with 0 and gives you the 0. So test with `count` first." },
        { part: "A missing key", text: "[java] `get` returns `null`, which means nothing there. Putting that into an `int` stops the program. So test with `containsKey` first." },
        { part: "A missing key", text: "[python] `price[\"cake\"]` stops the program with a `KeyError`. So test with `in` first." },
      ],
    },
    {
      kind: "cells",
      caption: "Counting votes: tea, coffee, tea, lassi, tea, coffee",
      cells: ["0", "0", "0"],
      cellLabels: ["tea", "coffee", "lassi"],
      readouts: ["Vote read"],
      steps: [
        { values: ["-"], note: "The map starts empty. A 0 here means the drink isn't stored yet." },
        { cells: ["1", "0", "0"], lit: [0], values: ["tea"], note: "First vote. `tea` is new, so it starts from 0 and becomes 1." },
        { cells: ["1", "1", "0"], lit: [1], values: ["coffee"], note: "`coffee` is new too." },
        { cells: ["2", "1", "0"], lit: [0], values: ["tea"], note: "`tea` is already there. Add 1 to its count." },
        { cells: ["2", "1", "1"], lit: [2], values: ["lassi"], note: "`lassi` appears." },
        { cells: ["3", "1", "1"], lit: [0], values: ["tea"], note: "`tea` again." },
        { cells: ["3", "2", "1"], lit: [1], values: ["coffee"], note: "The last vote. One pass over the votes gave every count." },
      ],
    },
    {
      kind: "code",
      heading: "Counting with a map",
      intro: "Counting is the job you'll give a map most often.",
      code: "count-votes",
      output: "tea 3\ncoffee 2\nlassi 1",
      notes: [
        { part: "Old count plus 1", text: "That is the whole method. The only care needed is the first time a drink appears, when the old count is 0." },
        { part: "count[drink]", text: "[cpp] A new drink starts at 0 by itself, so one line does it." },
        { part: "getOrDefault", text: "[java] Gives 0 for a drink not stored yet." },
        { part: "count.get(drink, 0)", text: "[python] Gives 0 for a drink not stored yet." },
        { part: "No promised order", text: "[cpp, java] The map doesn't keep keys in the order you added them. So this program asks for each drink by name." },
        { part: "Order", text: "[python] A dict keeps keys in the order you added them. This program still asks for each drink by name, so you choose what gets printed first." },
      ],
    },
    {
      kind: "check",
      question: "A map is empty. You store `asha` = 40, then `ravi` = 30, then `asha` = 10. What are its size and the value for `asha`?",
      options: ["3 keys, 40", "2 keys, 10", "2 keys, 50"],
      answer: 1,
      why: "A key appears once, so the third line replaces Asha's value and adds no key. 50 would need you to add it yourself: `asha` = old value + 10.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Looking up a key that isn't there. Check first.",
        "[cpp] Testing for a key with `price[\"cake\"] == 0`. The test itself adds `cake`.",
        "Expecting the keys to come out sorted. If you need them sorted, sort them yourself.",
        "Searching a map by value. It is fast only by key.",
      ],
    },
    {
      kind: "try",
      heading: "Your turn",
      task: "Tea costs 20 and a bun 15. An order is tea, bun, tea. Keep the prices in a map, loop over the order, and print the total.",
      hint: "For each item in the order, add its price to a total that starts at 0.",
      code: "order-bill",
      output: "55",
    },
  ],
  practice: [
    { title: "Valid Anagram", href: "https://leetcode.com/problems/valid-anagram/", note: "Count the letters of each word, then compare the counts." },
    { title: "Two Sum", href: "https://leetcode.com/problems/two-sum/", note: "Remember where you saw each number." },
  ],
};
