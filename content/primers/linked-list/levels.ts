import type { Lesson, LessonLevel } from "../types.ts";

export const levels: Record<LessonLevel, Lesson> = {
  beginner: {
    intro: "Some things are kept as a chain, where each item only knows where the next one is. This lesson shows how to get around such a chain, using a treasure hunt.",
    blocks: [
      {
        kind: "text",
        heading: "A treasure hunt",
        body: `Meera sets up a treasure hunt at home. Each card has a number on it, and a line that says where the next card is hidden. The first card is under the doormat. It says "look in the fridge". The card in the fridge says "look behind the clock", and so on.

The last card says nothing about a next place. That is how you know the hunt is over.

The numbers on the cards, in order, are 4, 9, 2, 7, 5, 8, 3. You can't see them all at once, and nobody tells you how many there are. **What number is on the middle card?**`,
      },
      {
        kind: "text",
        heading: "The slow way",
        body: `Start at the doormat and follow the cards to the end, counting as you go. You count 7 cards. The middle one is the 4th.

Now go back to the doormat and follow the cards again until you reach the 4th.

It works, but you made two trips, and on the first trip you walked straight past the card you wanted. You couldn't know it was the one, because you didn't know yet how long the hunt was.`,
      },
      {
        kind: "text",
        heading: "The quick way",
        body: `Bring two friends. Both start at the first card. Asha moves **one card** at a time. In the same time, Bilal moves **two cards**.

Bilal goes twice as fast, so when Bilal reaches the end, Asha has gone half as far. Half way along is the middle. One trip, and nobody counted anything.

Press Next and watch where each friend stands.`,
      },
      {
        kind: "graph",
        caption: "Seven cards, two friends",
        directed: true,
        nodes: [
          { id: "n0", label: "4", x: 8, y: 0 },
          { id: "n1", label: "9", x: 22, y: 0 },
          { id: "n2", label: "2", x: 36, y: 0 },
          { id: "n3", label: "7", x: 50, y: 0 },
          { id: "n4", label: "5", x: 64, y: 0 },
          { id: "n5", label: "8", x: 78, y: 0 },
          { id: "n6", label: "3", x: 92, y: 0 },
        ],
        edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n3", "n4"], ["n4", "n5"], ["n5", "n6"]],
        readouts: ["Asha's card", "Bilal's card"],
        steps: [
          {
            lit: ["n0"],
            tags: { n0: "both" },
            values: ["4", "4"],
            note: "Both friends start at the first card, the one with 4.",
          },
          {
            lit: ["n1", "n2"],
            tags: { n1: "Asha", n2: "Bilal" },
            values: ["9", "2"],
            note: "Asha moves one card, to 9. Bilal moves two cards, to 2.",
          },
          {
            lit: ["n2", "n4"],
            tags: { n2: "Asha", n4: "Bilal" },
            values: ["2", "5"],
            note: "Asha moves one card, to 2. Bilal moves two cards, to 5.",
          },
          {
            lit: ["n3", "n6"],
            tags: { n3: "Asha", n6: "Bilal" },
            values: ["7", "3"],
            note: "Asha moves one card, to 7. Bilal moves two cards, to 3. No card follows 3, so Bilal stops. Asha is on the middle card: 7.",
          },
        ],
      },
      {
        kind: "check",
        question: "A hunt has six cards numbered 1, 2, 3, 4, 5, 6 in order. Bilal moves on whenever there is at least one card after the current one, even if the two-card move goes off the end. Where is Asha when they stop?",
        options: ["Card 3", "Card 4", "Card 6"],
        answer: 1,
        why: "Asha goes 1, 2, 3, 4. Bilal goes 1, 3, 5, then off the end. With six cards there are two middle ones, 3 and 4, and this way of walking lands on the second. Card 6 is where the chain ends, not its middle.",
      },
      {
        kind: "words",
        heading: "Words before the code",
        items: [
          { word: "Node", meaning: "One card. It holds two things: a value (the number) and where the next card is." },
          { word: "Link", meaning: "The \"where the next card is\" part. In code it is called `next`." },
          {
            word: "Linked list",
            meaning: "The whole hunt: nodes joined one after another by links. The first node is called the **head**.",
          },
          {
            word: "None",
            meaning: "The word for \"there is no next card\". C++ writes it `nullptr` and Java writes it `null`.",
          },
          {
            word: "Pointer",
            meaning: "A name that remembers which node you are on, like a finger resting on a card. Moving it does not move or change the card.",
          },
          { word: "Loop", meaning: "A way to repeat the same steps for as long as something stays true." },
          { word: "Function", meaning: "A named set of steps. You hand it something, and it hands an answer back." },
        ],
      },
      {
        kind: "code",
        heading: "The treasure hunt in code",
        intro: "`slow` is Asha and `fast` is Bilal. You give the function the head, which is the first card.",
        code: "middle-card",
        notes: [
          { part: "Node", text: "describes what one card is made of: a `value` and a `next`." },
          { part: "slow = head, fast = head", text: "puts both fingers on the first card." },
          {
            part: "The loop",
            text: "runs only while `fast` is on a card and there is a card after it. Without that check, `fast` could try to move on from a card that isn't there, and the program would crash.",
          },
          {
            part: "slow.next",
            text: "means \"the card that this card points to\". `fast.next.next` follows two links in a row. C++ writes these with `->` instead of a dot.",
          },
          { part: "slow.value", text: "is the number on the middle card, which is the answer." },
        ],
      },
      {
        kind: "recipe",
        heading: "The pattern behind it",
        intro: "The middle card is one question. Many others about chains are solved the same way. Three steps never change, and you choose three things.",
        same: [
          "Put your fingers on the starting cards.",
          "Move along one turn at a time. If you are about to rewrite a card, first note where it pointed.",
          "Stop when the front finger runs out of cards, and give the answer.",
        ],
        decide: [
          "Fingers",
          "Each turn",
          "Answer",
        ],
        rows: [
          {
            question: "What number is on the middle card?",
            picks: [
              "two, both on the first card",
              "one moves 1 card, the other moves 2",
              "the slow finger's card",
            ],
          },
          {
            question: "What number is on the last card?",
            picks: [
              "one, on the first card",
              "move 1 card",
              "the card with nothing after it",
            ],
          },
          {
            question: "Make the hunt run backwards",
            picks: [
              "one on this card, one on the card before",
              "rewrite this card to point back, then move on",
              "the old last card is now first",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "Why keep things in a chain at all?",
        body: `Suppose Meera wants to add a new card between the fridge card and the clock card. She rewrites the fridge card to point to the new hiding place, and writes on the new card "look behind the clock". No other card changes, even if there are a thousand of them.

The price is that you can't jump to the 500th card. You have to follow 499 links to get there.`,
      },
      {
        kind: "list",
        heading: "How to spot this kind of question",
        items: [
          "The things are chained: each one only tells you the next one.",
          "It asks for a place you can't jump to, such as the middle or the end.",
          "It asks you to change the order by changing who points to whom.",
        ],
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Moving `fast` two cards without checking that they exist.",
          "Forgetting the list can be empty. Then there is no head and no middle, so check for that before asking for a value.",
          "Mixing up the node and its value. Two different cards can have the same number.",
        ],
      },
    ],
  },
  intermediate: {
    intro: "Here you change the links themselves: turn a whole linked list around, without making a copy of it.",
    blocks: [
      {
        kind: "recipe",
        heading: "The pattern",
        intro: "A linked list is a chain of **nodes**. Each node holds a value and a **link** called `next`, which leads to the following node. The first node is the **head**. Almost every question uses three steps.",
        same: [
          "**Place names** on the starting nodes. Add a spare node in front, called a **dummy**, if the head could change.",
          "**Each turn**, save any link you are about to overwrite, do the work, move the names on.",
          "**Finish** when the leading name runs out. Join the pieces and return the right node.",
        ],
        decide: [
          "Names",
          "Each turn",
          "Finish",
        ],
        rows: [
          {
            question: "Turn the list around",
            picks: [
              "node before, this node, saved next",
              "save, point back, move on",
              "return the node before",
            ],
          },
          {
            question: "Find the middle",
            picks: [
              "slow and fast",
              "slow moves 1, fast moves 2",
              "return slow",
            ],
          },
          {
            question: "Remove the nth node from the end",
            picks: [
              "dummy, a lead and a trail",
              "give lead n nodes of head start, then move both",
              "link past the node after trail",
            ],
          },
          {
            question: "Join two sorted lists",
            picks: [
              "dummy, last node, two front nodes",
              "attach the smaller front node",
              "hang on the rest, return `dummy.next`",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "Fill in the first row",
        body: "The list is 1, 2, 3, 4, 5. **Make it run 5, 4, 3, 2, 1, and return the new head.**\n\nThe names are `prev`, the first node of the part already turned, `curr`, the node you are turning, and `nxt`, which holds the rest of the list. There is one trap. The moment you change a node's `next`, you lose the only way to reach the rest. So you save it first.",
      },
      {
        kind: "graph",
        caption: "Turning 1, 2, 3, 4, 5 around",
        directed: true,
        nodes: [
          { id: "n0", label: "1", x: 10, y: 0 },
          { id: "n1", label: "2", x: 30, y: 0 },
          { id: "n2", label: "3", x: 50, y: 0 },
          { id: "n3", label: "4", x: 70, y: 0 },
          { id: "n4", label: "5", x: 90, y: 0 },
        ],
        edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n3", "n4"]],
        readouts: ["prev", "curr"],
        steps: [
          {
            links: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n3", "n4"]],
            values: ["none", "1"],
            note: "Nothing is turned yet. prev is empty, and curr is on the first node.",
            lit: ["n0"],
            tags: { n0: "curr" },
          },
          {
            links: [["n1", "n2"], ["n2", "n3"], ["n3", "n4"]],
            values: ["1", "2"],
            note: "Save 2 in nxt. Point 1 at nothing. Move both names one node on.",
            lit: ["n1"],
            tags: { n0: "prev", n1: "curr" },
            done: ["n0"],
          },
          {
            links: [["n2", "n3"], ["n3", "n4"], ["n1", "n0"]],
            values: ["2", "3"],
            note: "Save 3 in nxt. Point 2 at 1. Move both names one node on.",
            lit: ["n2"],
            tags: { n1: "prev", n2: "curr" },
            done: ["n0", "n1"],
          },
          {
            links: [["n3", "n4"], ["n1", "n0"], ["n2", "n1"]],
            values: ["3", "4"],
            note: "Save 4 in nxt. Point 3 at 2. Move both names one node on.",
            lit: ["n3"],
            tags: { n2: "prev", n3: "curr" },
            done: ["n0", "n1", "n2"],
          },
          {
            links: [["n1", "n0"], ["n2", "n1"], ["n3", "n2"]],
            values: ["4", "5"],
            note: "Save 5 in nxt. Point 4 at 3. Move both names one node on.",
            lit: ["n4"],
            tags: { n3: "prev", n4: "curr" },
            done: ["n0", "n1", "n2", "n3"],
          },
          {
            links: [["n1", "n0"], ["n2", "n1"], ["n3", "n2"], ["n4", "n3"]],
            values: ["5", "none"],
            note: "Save the empty link in nxt. Point 5 at 4. Move both names one node on. curr has run off the end, so prev (5) is the new first node.",
            tags: { n4: "prev" },
            done: ["n0", "n1", "n2", "n3", "n4"],
          },
        ],
      },
      {
        kind: "code",
        heading: "Save, turn, step",
        intro: "Every pass of the loop does the same three things, in this order.",
        code: "reverse-list",
        notes: [
          { part: "nxt = curr.next", text: "saves the rest of the list. Do this before anything else." },
          {
            part: "curr.next = prev",
            text: "turns one link backwards. On the first pass `prev` is empty, which is right: the old head is now the end.",
          },
          { part: "prev = curr, curr = nxt", text: "moves both names one node forward." },
          {
            part: "return prev",
            text: "because `curr` has run off the end. `prev` is on the last node you turned, the new head.",
          },
        ],
      },
      {
        kind: "check",
        question: "In the middle of reversing, you run `curr.next = prev` before saving `curr.next` anywhere. What happens?",
        options: [
          "Nothing, you can still reach the rest through prev",
          "The nodes after curr can no longer be reached",
          "Those nodes are reversed twice",
        ],
        answer: 1,
        why: "`curr.next` was the only link you held to the rest. `prev` leads backwards, into the part already turned, so it can't take you forward.",
      },
      {
        kind: "text",
        heading: "A second row",
        body: "**Remove the 2nd node from the end of 1, 2, 3, 4, 5.** Same steps, new choices.\n\nPut a dummy before 1, and put `lead` and `trail` on it. Move `lead` 2 nodes, to the node 2. Now move both until `lead` is on the last node, 5. `trail` is then on 3. Point 3 at 5, and the 4 is gone: 1, 2, 3, 5.\n\nThe dummy matters when the node to remove is the head, because there is still a node before it.",
      },
      {
        kind: "list",
        heading: "When you meet a new question",
        ordered: true,
        items: [
          "Are you looking for a place, or changing links? For a place, think of two names at different speeds or a fixed gap apart.",
          "Could the first node change or be removed? Then start with a dummy and return `dummy.next`.",
          "Which link will you overwrite, and what would you lose? Save that node first.",
          "Is it two jobs or more? Find the middle, cut, turn a half, and merge are pieces you can chain.",
          "Try it on 0, 1 and 2 nodes before you trust it.",
        ],
      },
      {
        kind: "text",
        heading: "How much work is it?",
        body: `Each node is visited once, and each visit is a few small actions. A list twice as long takes about twice the work. This is written **O(n)**, said "order n".

The extra memory is three names, whether the list has five nodes or five million. That is written **O(1)**: it does not grow with the list.`,
      },
      {
        kind: "list",
        heading: "Easy mistakes",
        items: [
          "Returning `head` after reversing. The old head is now the last node.",
          "Asking for `fast.next.next` without checking that `fast.next` exists. Try your code on lists of 0, 1 and 2 nodes.",
          "Cutting a list in two but leaving the last node of the first half pointing into the second. Set its `next` to empty.",
        ],
      },
    ],
  },
  advanced: {
    intro: "Why two speeds are guaranteed to meet inside a loop, how that finds where the loop begins, and how to combine the basic moves.",
    blocks: [
      {
        kind: "text",
        heading: "Why they must meet",
        body: `A list can be broken so that some node's \`next\` leads back to an earlier node. Walking it never ends.

Move \`slow\` by one node and \`fast\` by two. If there is no loop, \`fast\` reaches the end. If there is a loop, both get stuck inside it. Count how far \`fast\` has to go, moving forward, to catch \`slow\`. Each turn \`fast\` gains exactly one node, so that distance drops by 1: for example 3, 2, 1, 0. It can't jump over zero. So they meet.`,
      },
      {
        kind: "text",
        heading: "Meeting is not the start",
        body: "Where they meet depends on how long the tail is and how big the loop is. Run the example below: the loop starts at node 3, but they meet at node 5. Returning the meeting node is a common wrong answer. A second walk fixes it.",
      },
      {
        kind: "graph",
        caption: "A list whose end points back to node 3",
        directed: true,
        nodes: [
          { id: "n0", label: "1", x: 10, y: 20 },
          { id: "n1", label: "2", x: 28, y: 20 },
          { id: "n2", label: "3", x: 46, y: 20 },
          { id: "n3", label: "4", x: 64, y: 6 },
          { id: "n4", label: "5", x: 82, y: 20 },
          { id: "n5", label: "6", x: 64, y: 34 },
        ],
        edges: [["n0", "n1"], ["n1", "n2"], ["n2", "n3"], ["n3", "n4"], ["n4", "n5"], ["n5", "n2"]],
        readouts: ["slow on", "fast on"],
        steps: [
          { lit: ["n0"], tags: { n0: "both" }, values: ["1", "1"], note: "Both start on node 1." },
          {
            lit: ["n1", "n2"],
            tags: { n1: "slow", n2: "fast" },
            values: ["2", "3"],
            note: "slow moves one node to 2. fast moves two nodes to 3.",
          },
          {
            lit: ["n2", "n4"],
            tags: { n2: "slow", n4: "fast" },
            values: ["3", "5"],
            note: "slow moves one node to 3. fast moves two nodes to 5.",
          },
          {
            lit: ["n2", "n3"],
            tags: { n3: "slow", n2: "fast" },
            values: ["4", "3"],
            note: "slow moves one node to 4. fast moves two nodes to 3.",
          },
          {
            lit: ["n4"],
            tags: { n4: "both" },
            values: ["5", "5"],
            note: "They meet on node 5, after 4 moves by slow. This proves there is a loop. But 5 is not where the loop starts.",
          },
          {
            lit: ["n0", "n4"],
            tags: { n0: "slow", n4: "fast" },
            values: ["1", "5"],
            note: "Send slow back to node 1. fast stays on 5. From now on both move one node at a time.",
          },
          {
            lit: ["n1", "n5"],
            tags: { n1: "slow", n5: "fast" },
            values: ["2", "6"],
            note: "slow moves to 2. fast moves to 6.",
          },
          {
            lit: ["n2"],
            tags: { n2: "both" },
            values: ["3", "3"],
            note: "slow moves to 3. fast moves to 3. They meet again, and this time it is on node 3, the start of the loop.",
          },
        ],
      },
      {
        kind: "text",
        heading: "Why the second walk works",
        body: `Call the number of links before the loop **a**. Call the distance from the loop's start to the meeting node **b**, and the loop's length **c**.

\`slow\` walked a + b. \`fast\` walked twice that. The extra a + b that \`fast\` walked was spent going round and round, so a + b is a whole number of laps.

Now stand on the meeting node, b steps into the loop. Walk a more steps. You are a + b steps into the loop, which is whole laps, which is the start. A walker from the head also needs a steps to get there. So they arrive together.

In the picture a = 2, b = 2 and c = 4.`,
      },
      {
        kind: "code",
        heading: "Finding the start of the loop",
        code: "cycle-start",
        notes: [
          { part: "First loop", text: "moves at two speeds until the names meet or `fast` falls off the end." },
          {
            part: "Inner loop",
            text: "moves both one node at a time. It may run zero times, when the meeting node is the head itself.",
          },
          {
            part: "Cost",
            text: "is O(n) time and O(1) extra memory. Remembering every visited node in a set also works, but its memory grows with the list.",
          },
        ],
      },
      {
        kind: "check",
        question: "Someone tests for a meeting with `slow.val == fast.val` instead of asking whether both are the same node. Which list with no loop fools it?",
        options: ["5, 7, 7", "1, 2, 3", "7 (one node)"],
        answer: 0,
        why: "After one turn `slow` is on the first 7 and `fast` is on the second. The values match, but they are two different nodes, so the code reports a loop that isn't there. Compare the nodes.",
      },
      {
        kind: "code",
        heading: "Chaining the moves",
        intro: "**Reorder 1, 2, 3, 4, 5 into 1, 5, 2, 4, 3**: front, back, front, back. You can't walk backwards, so make the back half run backwards first. Find the middle, cut there and reverse the second half, then take one node from each half in turn.",
        code: "reorder-list",
        notes: [
          {
            part: "fast.next and fast.next.next",
            text: "stops `slow` on the last node of the first half, which is where you cut. With an even length, this picks the first of the two middles.",
          },
          {
            part: "slow.next = None",
            text: "separates the halves. Without it the woven list can end up pointing back into itself.",
          },
          { part: "n1, n2", text: "save both onward links before either one is overwritten." },
        ],
      },
      {
        kind: "recipe",
        heading: "Harder questions, same three choices",
        intro: "The harder questions chain the basic moves, or find a chain where you did not expect one.",
        same: [
          "Place the names.",
          "Save, work, move on.",
          "Finish by joining the pieces or returning a node.",
        ],
        decide: [
          "Names",
          "Each turn",
          "Finish",
        ],
        rows: [
          {
            question: "Turn the list around in groups of k",
            picks: [
              "dummy, node before the group, reversing names",
              "count k ahead, then turn those k links",
              "stop at a short group",
            ],
          },
          {
            question: "Sort a linked list",
            picks: [
              "slow, fast, then merging names",
              "cut in half, sort each half, merge",
              "0 or 1 node is already sorted",
            ],
          },
          {
            question: "Find the repeated number in an array",
            picks: [
              "slow and fast, holding box numbers",
              "follow one link or two",
              "second meeting is the answer",
            ],
          },
        ],
      },
      {
        kind: "text",
        heading: "Turning in groups",
        body: "**Turn 1, 2, 3, 4, 5 around in groups of 2.** First look 2 nodes ahead. If they exist, turn them, then join the group to both sides. The group's old first node is now its end, so it becomes the node before the next group.\n\nThe result is 2, 1, 4, 3, 5. The 5 has no partner, and counting first means you never touch it.\n\nSorting uses the same joining skill. Split at the middle, sort each half by the same method, and merge. A function that calls itself like this uses **recursion**.",
      },
      {
        kind: "text",
        heading: "A chain hidden in an array",
        body: "**The array 1, 3, 4, 2, 2 holds numbers from 1 to 4, and one is repeated. Which?** You may not change it.\n\nRead each value as a link: from box `i` go to box `nums[i]`. From box 0 you visit 0, 1, 3, 2, 4, and then 2 again. That is a loop starting at 2. Two boxes, 3 and 4, both lead into box 2, because both hold the value 2. So the start of the loop is the repeated number, and the two walks from above find it.",
      },
      {
        kind: "list",
        heading: "When a linked list trick is the wrong tool",
        items: [
          "**You need the kth item again and again.** Each lookup walks from the head. Copy into an array once.",
          "**The question is only about values**, such as whether any value repeats. A set of seen values is shorter and clearer.",
          "**You are merging many sorted lists.** Comparing every front node each time is slow with many lists. Keep the front nodes in a heap, which hands you the smallest quickly.",
        ],
      },
    ],
  },
};
