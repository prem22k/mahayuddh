import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "two-tables",
  title: "Two tables and the numbers between them",
  summary: "Know why data is split into tables, and follow a number from one table to another.",
  blocks: [
    {
      kind: "text",
      heading: "Why not one big page?",
      body: `Asha has ordered three times. Suppose the canteen wrote her name, city and year next to every order. It would copy the same details three times. If she moved to another city, someone would have to fix every copy, and one missed copy would leave the notebook disagreeing with itself.

So each fact is written **once**. Students are in one table, the menu is in another, and a third table, \`orders\`, records who bought what.`,
    },
    { kind: "table", table: "orders" },
    {
      kind: "text",
      heading: "A number that stands for a row",
      body: `There are no names in \`orders\`, only numbers. Every student has an \`id\`, and no two students share one. A column like that is called the **primary key**. It points to exactly one row, even if two students had the same name.

In \`orders\`, the column \`student_id\` holds one of those ids. A column that holds another table's key is called a **foreign key**. \`item_id\` is one too: it holds an \`id\` from \`items\`.

To read an order, you look the number up in the other table, the way you'd look up a roll number in a register.`,
    },
    {
      kind: "cells",
      caption: "Looking up item_id",
      cols: 2,
      cells: ["1", "Tea", "2", "Coffee", "3", "Samosa", "4", "Dosa", "5", "Thali", "6", "Brownie"],
      readouts: ["Order", "item_id", "Item"],
      steps: [
        { values: ["1", "1", "?"], note: "These boxes are the menu: id on the left, name on the right. Order 1 says item_id 1." },
        { lit: [0, 1], values: ["1", "1", "Tea"], note: "Find 1 in the id column and read across. Order 1 was for Tea." },
        { lit: [6, 7], values: ["2", "4", "Dosa"], note: "Order 2 says item_id 4. Row 4 is Dosa." },
        { lit: [4, 5], values: ["3", "3", "Samosa"], note: "Order 3 says item_id 3. That's Samosa." },
        { lit: [8, 9], values: ["4", "5", "Thali"], note: "Order 4 says item_id 5. That's Thali." },
        { lit: [0, 1], values: ["5", "1", "Tea"], note: "Order 5 says item_id 1, so it's Tea again. Tea is written once and used many times." },
      ],
    },
    {
      kind: "sql",
      heading: "Look one up yourself",
      intro: "Asha's id is 1. This finds her orders. Change the 1 to 2 to see Ravi's.",
      query: "SELECT id, item_id, quantity\nFROM orders\nWHERE student_id = 1;",
      notes: [
        { part: "id", text: "here is the order's own number, the primary key of `orders`. Each table has its own ids." },
        { part: "item_id", text: "is still a number. To see what she bought, look it up on the menu: 1, 3 and 5 are Tea, Samosa and Thali." },
      ],
    },
    {
      kind: "sql",
      heading: "The other direction",
      intro: "Start from an item and find who wanted it. Item 1 is Tea. Try `item_id = 4`, then look those student ids up in `students`.",
      query: "SELECT student_id, quantity\nFROM orders\nWHERE item_id = 1;",
    },
    {
      kind: "check",
      question: "An order row has id 7, student_id 2, item_id 3. Who placed it?",
      options: ["The student whose id is 7", "The student whose id is 2", "The student whose id is 3"],
      answer: 1,
      why: "Only `student_id` points at students. The 7 is the order's own number, and the 3 points at an item. Student 2 is Ravi.",
    },
    {
      kind: "list",
      heading: "Easy mistakes",
      items: [
        "Matching the wrong ids. `orders.id` numbers the orders. It has nothing to do with which student is number 1.",
        "Expecting a primary key to repeat. Ids in `students` never repeat, but `student_id` in `orders` can, because one student can order many times.",
        "Thinking every row must be pointed at. Zoya is student 5 and no order has that number. Item 6, Brownie, is in no order either.",
      ],
    },
    {"kind": "recipe", "heading": "The pattern", "same": ["Find the number you start from.", "Find the column that holds that number.", "Read the row, and follow the next number if you need to."], "decide": ["Start with", "Look in"], "rows": [{"question": "What did Kabir order?", "picks": ["Kabir's id in students", "orders.student_id"]}, {"question": "Who ordered a Dosa?", "picks": ["Dosa's id in items", "orders.item_id"]}, {"question": "What does order 7 cost each?", "picks": ["order 7's item_id", "items.id"]}]},
    {
      kind: "sqltask",
      heading: "Your turn",
      task: "Kabir's id is 4. Show the **item_id** and **quantity** of each of Kabir's orders, in that order of columns.",
      hint: "You need the `orders` table, and a test on `student_id`.",
      answer: "SELECT item_id, quantity\nFROM orders\nWHERE student_id = 4;",
    },
  ],
  practice: [
    { title: "Classes With at Least 5 Students", href: "https://leetcode.com/problems/classes-with-at-least-5-students/", note: "Practises grouping a table whose student column repeats, as `student_id` does here." },
    { title: "Find Followers Count", href: "https://leetcode.com/problems/find-followers-count/", note: "Practises counting rows for each id number." },
  ],
};
