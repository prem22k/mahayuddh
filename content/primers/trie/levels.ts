import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro: "When you type the first letters of a name, your phone shows who matches. This lesson shows a way to store names so that this is quick.",
    blocks: [
      {
        kind: "text",
        heading: "The contacts on a phone",
        body: `Your phone has four contacts: ram, ravi, rani and sam. You type **ra**.

The phone has to answer: **does any name start with these letters?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Read the contacts one by one. Does ram start with ra? Does ravi? Does rani? Does sam? Compare the first letters each time.

With four names you won't notice. With a hundred thousand words in a dictionary, you would check them all for every letter somebody types, even when nothing matches.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Store the names letter by letter, so that names which start the same way **share** their first steps.

Picture a start point. Below it are the first letters, r and s. Below r is a. Below that a, the names split into m, v and n.

To look for ra, start at the top and follow r, then a. If you can follow every letter you typed, some name begins that way. If a letter is missing, none does. You never read the other names.

Press Next to follow the letters.`,
      },
      {
        kind: "graph",
        caption: "Four names, one letter per circle",
        nodes: [
          { id: "p", label: "start", x: 50, y: 0 },
          { id: "pr", label: "r", x: 32, y: 18 },
          { id: "ps", label: "s", x: 80, y: 18 },
          { id: "pra", label: "a", x: 32, y: 36 },
          { id: "psa", label: "a", x: 80, y: 36 },
          { id: "pram", label: "m", x: 12, y: 54 },
          { id: "prav", label: "v", x: 32, y: 54 },
          { id: "pran", label: "n", x: 54, y: 54 },
          { id: "psam", label: "m", x: 80, y: 54 },
          { id: "pravi", label: "i", x: 32, y: 72 },
          { id: "prani", label: "i", x: 54, y: 72 },
        ],
        edges: [
          ["p", "pr"],
          ["p", "ps"],
          ["pr", "pra"],
          ["ps", "psa"],
          ["pra", "pram"],
          ["pra", "prav"],
          ["pra", "pran"],
          ["psa", "psam"],
          ["prav", "pravi"],
          ["pran", "prani"],
        ],
        readouts: ["Typed", "Letters matched"],
        steps: [
          {
            lit: ["p"],
            path: [],
            tags: { pram: "ram", pravi: "ravi", prani: "rani", psam: "sam" },
            values: ["ra", "nothing yet"],
            note: "You typed ra. Begin at the start circle.",
          },
          {
            lit: ["pr"],
            path: ["p-pr"],
            tags: { pram: "ram", pravi: "ravi", prani: "rani", psam: "sam" },
            values: ["ra", "r"],
            note: "Is there an r below the start? Yes. Move down to it.",
          },
          {
            lit: ["pra"],
            path: ["p-pr", "pr-pra"],
            tags: { pram: "ram", pravi: "ravi", prani: "rani", psam: "sam" },
            values: ["ra", "ra"],
            note: "Is there an a below the r? Yes. Both letters are found, so some name starts with ra.",
            done: ["pram", "prav", "pravi", "pran", "prani"],
          },
          {
            lit: ["p"],
            path: [],
            tags: { pram: "ram", pravi: "ravi", prani: "rani", psam: "sam" },
            values: ["re", "nothing yet"],
            note: "Now you type re. Begin at the start circle again.",
          },
          {
            lit: ["pr"],
            path: ["p-pr"],
            tags: { pram: "ram", pravi: "ravi", prani: "rani", psam: "sam" },
            values: ["re", "r"],
            note: "There is an r. Move down.",
          },
          {
            lit: ["pr"],
            path: ["p-pr"],
            tags: { pram: "ram", pravi: "ravi", prani: "rani", psam: "sam" },
            values: ["re", "r"],
            note: "Is there an e below the r? No, only an a. No name starts with re, and you can stop.",
          },
        ],
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          {
            word: "Node",
            meaning: "One circle in the picture. It remembers which circles are below it, and which letter leads to each.",
          },
          {
            word: "Trie",
            meaning: "This whole shape of letters. Say it like \"try\". The top node, where you begin, is the **root**.",
          },
          { word: "Prefix", meaning: "The first few letters of a word. ra is a prefix of ravi." },
          { word: "Map", meaning: "A lookup table. You give it a letter and it gives back the node for that letter." },
          { word: "Loop", meaning: "A way to repeat the same steps, here once for each letter." },
          { word: "Function", meaning: "A named set of steps. You hand it something, and it may hand an answer back." },
        ],
      },
      {
        kind: "code",
        heading: "The contact book in code",
        intro: "[cpp, java] `add` stores one name. `startsWith` answers the question.\n\n[python] `add` stores one name. `starts_with` answers the question.",
        code: "contact-book",
        notes: [
          {
            part: "Node",
            text: "has one thing inside: a map called `next`, from a letter to the node below. A new node's map is empty.",
          },
          { part: "node = root", text: "puts you at the top before reading any letter." },
          {
            part: "In add",
            text: "if the letter has no node yet, make one. Then step down into it. If it is there already, you reuse it.",
          },
          {
            part: "While looking",
            text: "a missing letter means the answer is no, straight away. Nothing is created while looking.",
          },
          { part: "return True", text: "is reached only when every letter was found." },
        ],
      },
      {
        kind: "text",
        heading: "When is a path a whole name?",
        body: `In this book you can follow r, a, v. But nobody is called rav. It is only the beginning of ravi.

To tell them apart, each node can carry a yes or no mark that says **a whole word ends here**. The node for the last i in ravi has it. The node for v does not. The code above only asks about beginnings, so it has no need for the mark.`,
      },
      {
        kind: "check",
        question: "You add the name \"rama\" to the book, which already has ram, ravi, rani and sam. How many new nodes are made?",
        options: ["4", "1", "0"],
        answer: 1,
        why: "r, a and m are there already, so you walk through them. Only the final a is new. If you said 4, you gave each name its own separate path.",
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The phone book is one question. Others are solved the same way. Three steps stay, and you choose two things.",
        same: [
          "Store the words letter by letter, sharing the same beginnings.",
          "Walk down one letter at a time.",
          "Stop when the next letter is missing.",
        ],
        decide: ["What you store", "What you ask at the end"],
        rows: [
          { question: "Does any contact start with ra?", picks: ["the contact names", "did every letter have a circle?"] },
          { question: "Is rani a saved name?", picks: ["the names, with a mark where each ends", "is there a mark on the last circle?"] },
          { question: "How many shop items start with ch?", picks: ["item names, with a count on each circle", "what is the count where you stop?"] },
        ],
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "There are many words, and you ask about them again and again.",
          "It asks what starts with some letters, such as suggestions while typing.",
          "You read something one letter at a time and want to give up as soon as no word can match.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Making a new node for a letter that already has one. The old names below it are lost.",
          "Adding nodes while searching. Only adding a word should change the book.",
          "Saying a word is stored because its path exists. That path may be part of a longer word.",
        ],
      },
    ],
  },
  intermediate: {
    intro: "The steps every trie question shares, the trie built in code, and how to start on a new question.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A **trie** is a tree of letters, one step down per letter, starting at the top node, the **root**. Every trie question has the same three steps. What differs is what you put in, what you write on a node, and how you walk.",
        same: [
          "**Build.** From the root, step down one letter at a time, making missing nodes.",
          "**Note.** Write what you need on the nodes.",
          "**Walk.** Follow letters down, and stop when the next node does not exist.",
        ],
        decide: ["Store", "Note", "Walk"],
        rows: [
          { question: "Add words; ask for a word or a beginning", picks: ["the words", "an end mark", "follow the letters; a word needs the mark"] },
          { question: "Cut each word to its shortest root", picks: ["the roots", "an end mark", "stop at the first mark"] },
          { question: "Total of the scores of all names with a beginning", picks: ["the names", "a running total on each node", "read the total where the beginning ends"] },
          { question: "Does the latest text end with a banned word?", picks: ["the words backwards", "an end mark", "from the newest letter to older ones"] },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: `Take the first question in that table. **Build something that supports \`insert(word)\`, \`search(word)\` and \`startsWith(prefix)\`.**

Store "cat" and "car". Then \`search("ca")\` must say false, because ca was never stored, while \`startsWith("ca")\` must say true.

A set of words handles \`search\` well. It can't answer \`startsWith\` without looking through every word.`,
      },
      {
        kind: "text",
        heading: "One node for each beginning",
        body: "A **trie** (said \"try\") is a tree of letters. The top node, the **root**, stands for the empty beginning. Each step down adds one letter, so every node stands for one **prefix**, and words with the same start share nodes.\n\nEach node holds links to its **children**, one for each possible next letter, and a mark `is_end` (`isEnd` in C++ and Java) that says a whole word finishes here.",
      },
      {
        kind: "graph",
        caption: "cat and car are stored. \"end\" marks a whole word",
        nodes: [
          { id: "p", label: "start", x: 50, y: 0 },
          { id: "pc", label: "c", x: 50, y: 18 },
          { id: "pca", label: "a", x: 50, y: 36 },
          { id: "pcat", label: "t", x: 32, y: 54 },
          { id: "pcar", label: "r", x: 68, y: 54 },
        ],
        edges: [["p", "pc"], ["pc", "pca"], ["pca", "pcat"], ["pca", "pcar"]],
        readouts: ["Call", "Answer"],
        steps: [
          {
            lit: ["p"],
            path: [],
            tags: { pcat: "end", pcar: "end" },
            values: ["none yet", ""],
            note: "Both words share the circles c and a. Only t and r are marked as word ends.",
          },
          {
            lit: ["pca"],
            path: ["p-pc", "pc-pca"],
            tags: { pcat: "end", pcar: "end" },
            values: ["search(\"ca\")", "false"],
            note: "The walk reaches a. It has no end mark, so ca was never stored as a word.",
          },
          {
            lit: ["pca"],
            path: ["p-pc", "pc-pca"],
            tags: { pcat: "end", pcar: "end" },
            values: ["startsWith(\"ca\")", "true"],
            note: "Same walk. This question only asks whether the path exists, and it does.",
          },
          {
            lit: ["pca"],
            path: ["p-pc", "pc-pca"],
            tags: { pcat: "end", pcar: "end", pca: "end" },
            values: ["insert(\"ca\")", "done"],
            note: "Both circles exist already. Nothing is created; a gets an end mark.",
          },
          {
            lit: ["pca"],
            path: ["p-pc", "pc-pca"],
            tags: { pcat: "end", pcar: "end", pca: "end" },
            values: ["search(\"ca\")", "true"],
            note: "The same walk, and now a is marked.",
          },
          {
            lit: ["pca"],
            path: ["p-pc", "pc-pca"],
            tags: { pcat: "end", pcar: "end", pca: "end" },
            values: ["search(\"cab\")", "false"],
            note: "There is no b below a. Stop at once.",
          },
        ],
      },
      {
        kind: "code",
        heading: "One walk, two questions",
        intro: "For lower case English words, each node keeps a row of 26 boxes, one per letter. The letter a uses box 0, b box 1, and so on.",
        code: "trie",
        notes: [
          {
            part: "i = ord(c) - ord(\"a\")",
            text: "turns a letter into its box number. `ord` gives the computer's code for a letter; C++ and Java write `c - 'a'`.",
          },
          { part: "insert", text: "walks down, creating any missing node, then marks the last one." },
          { part: "walk", text: "follows the letters and hands back the node it reaches, or nothing." },
          { part: "search", text: "needs the node and the mark. `startsWith` needs only the node." },
        ],
      },
      {
        kind: "check",
        question: "The only word stored is \"apple\". What do `search(\"app\")` and `startsWith(\"app\")` return?",
        options: ["true and true", "false and true", "false and false"],
        answer: 1,
        why: "The path a, p, p exists, so `startsWith` is true. The second p has no end mark, so `search` is false. Without the mark, the two could not be told apart.",
      },
      {
        kind: "text",
        heading: "What it costs",
        body: `Each operation takes one step per letter of the word you give it: **O(L)**, where L is its length. Ten words stored or ten million, the walk is the same length.

The price is memory. In the worst case every stored letter gets its own node, and each node has 26 boxes.`,
      },
      {
        kind: "text",
        heading: "Now change one row",
        body: "**The roots are cat and bat. Shorten \"cattle\" and \"bats\".** Put the roots in a trie with end marks. Walk \"cattle\": c, a, t, and t is marked, so it becomes cat. You never look at the other three letters. \"bats\" becomes bat the same way. A word such as \"cow\" finds no o below c, so it stays as it is.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Ask which words are asked about again and again. Those go in the trie.",
          "Ask which end of the word is fixed. If matches are known by their last letter, store words backwards.",
          "Ask what a node must tell you: a word ends here, which word, how many, or a total.",
          "Ask how you move: one path, every child, or in step with a grid.",
          "Decide when to stop early.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Forgetting `is_end`, so every beginning counts as a word.",
          "Creating nodes inside `search`. Lookups must not change the trie.",
          "Using `c - 'a'` on input that may hold capitals or spaces. The box number falls outside 0 to 25, so you crash or read the wrong box.",
        ],
      },
    ],
  },
  advanced: {
    intro: "Why the walk is enough, what a dot does to the cost, and how a trie cuts short a search through a grid of letters.",
    blocks: [
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "The harder questions store something else in the nodes, or walk in another way.",
        same: [
          "Build the tree.",
          "Note what you need on the nodes.",
          "Walk, and stop when there is nowhere to go.",
        ],
        decide: ["Store", "Note", "Walk"],
        rows: [
          { question: "Which words can be traced in a grid?", picks: ["the word list", "the word on its last node", "move through grid and trie together"] },
          { question: "Add up how many words share each beginning of a word", picks: ["the words", "a count on each node", "add the counts along the word"] },
          { question: "Does the stream now end with a word?", picks: ["the words backwards", "an end mark", "newest letter first"] },
          { question: "Largest XOR of two numbers", picks: ["numbers as bits, biggest place first", "nothing", "take the opposite bit when you can"] },
        ],
      },
      {
        kind: "text",
        heading: "Why one path settles it",
        body: `Inserting a word creates the path that spells it and marks the last node. Nothing is ever removed, and each node has at most one child per letter.

So a stored prefix has exactly one path. If the walk hits a missing child, no inserted word went that way. That second fact is the useful one: it lets a search abandon a whole direction at once.`,
      },
      {
        kind: "text",
        heading: "Where the speed promise breaks",
        body: `A dot matches any letter, so there is no longer one path. You try a child, follow it as far as it goes, and if it fails, return and try the next.

A query made of dots can visit every node down to that depth. The cost is no longer the length of the query; at worst it grows with the size of the whole trie.`,
      },
      {
        kind: "graph",
        caption: "Searching for .ad in bat, bed, cad",
        nodes: [
          { id: "p", label: "start", x: 50, y: 0 },
          { id: "pb", label: "b", x: 30, y: 18 },
          { id: "pc", label: "c", x: 76, y: 18 },
          { id: "pba", label: "a", x: 18, y: 36 },
          { id: "pbe", label: "e", x: 44, y: 36 },
          { id: "pca", label: "a", x: 76, y: 36 },
          { id: "pbat", label: "t", x: 18, y: 54 },
          { id: "pbed", label: "d", x: 44, y: 54 },
          { id: "pcad", label: "d", x: 76, y: 54 },
        ],
        edges: [
          ["p", "pb"],
          ["p", "pc"],
          ["pb", "pba"],
          ["pb", "pbe"],
          ["pc", "pca"],
          ["pba", "pbat"],
          ["pbe", "pbed"],
          ["pca", "pcad"],
        ],
        readouts: ["Looking for", "Path so far"],
        steps: [
          {
            lit: ["p"],
            path: [],
            tags: { pbat: "end", pbed: "end", pcad: "end" },
            values: [".ad", "nothing"],
            note: "The dot can be any letter, so each child of the start is a possibility.",
          },
          {
            lit: ["pb"],
            path: ["p-pb"],
            tags: { pbat: "end", pbed: "end", pcad: "end" },
            values: [".", "b"],
            note: "Try b for the dot.",
          },
          {
            lit: ["pba"],
            path: ["p-pb", "pb-pba"],
            tags: { pbat: "end", pbed: "end", pcad: "end" },
            values: ["a", "ba"],
            note: "There is an a below b.",
          },
          {
            lit: ["pba"],
            path: ["p-pb", "pb-pba"],
            tags: { pbat: "end", pbed: "end", pcad: "end" },
            values: ["d", "ba"],
            note: "There is no d below ba, only t. This guess failed, so go back up.",
          },
          {
            lit: ["pc"],
            path: ["p-pc"],
            tags: { pbat: "end", pbed: "end", pcad: "end" },
            values: [".", "c"],
            note: "Back at the start. Try c for the dot.",
          },
          {
            lit: ["pca"],
            path: ["p-pc", "pc-pca"],
            tags: { pbat: "end", pbed: "end", pcad: "end" },
            values: ["a", "ca"],
            note: "There is an a below c.",
          },
          {
            lit: ["pcad"],
            path: ["p-pc", "pc-pca", "pca-pcad"],
            tags: { pbat: "end", pbed: "end", pcad: "end" },
            values: ["d", "cad"],
            note: "There is a d, the word is used up, and d is marked as an end. The answer is true.",
          },
        ],
      },
      {
        kind: "code",
        heading: "Search with dots",
        intro: "`dfs` asks whether the rest of the word, from letter `i`, can be spelled starting at `node`.",
        code: "wildcard",
        notes: [
          { part: "i at the end", text: "means every letter is used. Answer with the end mark." },
          { part: "The dot branch", text: "returns true at the first child that works, and false only after all fail." },
          { part: "A normal letter", text: "has one possible child, so there is nothing to choose." },
        ],
      },
      {
        kind: "text",
        heading: "Walking a grid and a trie together",
        body: `Write a function that takes a cell and a trie node. If the node has no child for the cell's letter, return. Otherwise step to that child and record its word, if it has one. Cross the cell out, call the function on the neighbours above, below, left and right that are inside the grid, then put the letter back. Start it from every cell, with the root.

Take the rows \`ab\` and \`dc\`, with the words \`abc\` and \`ad\`. Start at a, go right to b, then down to c: \`abc\` is found. Back at a, go down to d: \`ad\` is found. Starting at b, the root has no b, so you stop at once.

To save time, delete a child from the trie once it has no word and no children left.`,
      },
      {
        kind: "code",
        heading: "Many words in a grid",
        intro: "**Which words from a list can be traced through cells that share a side, using each cell once per word?** Searching once per word repeats the same walking. Put all words in a trie and move through grid and trie together. Each step into a neighbouring cell is also one step down the trie, and when the trie has no such step, you turn back.",
        code: "word-search-ii",
        notes: [
          { part: "No child", text: "stops the path: no word continues with this letter." },
          { part: "child.word", text: "stores the whole word at its last node. Clearing it reports each word once." },
          { part: "#", text: "marks a cell already used on this path. It is restored on the way back." },
        ],
      },
      {
        kind: "check",
        question: "The words are \"ab\" and \"abc\", and the grid row is a, b, c. Someone makes the search return as soon as it finds a word. What is found?",
        options: ["ab and abc", "only ab", "only abc"],
        answer: 1,
        why: "The search reaches ab first and returns, so it never steps on to c. A found word can be the beginning of a longer one, so record it and keep going.",
      },
      {
        kind: "text",
        heading: "Counts, backwards words and bits",
        body: "**Counts.** Add 1 on every node you pass while inserting. With ab and ac, node a holds 2, b and c hold 1. The word ab scores 2 + 1 = 3.\n\n**Backwards.** With the word cd, store d then c. When d arrives in a stream after c, walk d, c and find the mark.\n\n**Bits.** A number is a string of 0s and 1s. In 3 places, 5 is `101` and 2 is `010`. Store every number this way. For 5, ask for 0, then 1, then 0, taking the other child only when the wanted one is missing. You reach 2, and 5 XOR 2 is 7. A higher place is worth more than all lower ones together, so the earliest choice matters most.",
      },
      {
        kind: "list",
        heading: "When something else is better",
        items: [
          "**You only check whole words.** A hash set is shorter and uses less memory.",
          "**One pattern inside one long text.** Use a string matching method such as KMP.",
          "**A fixed word list and one prefix question.** Sort the words and binary search for the prefix.",
        ],
      },
    ],
  },
};
