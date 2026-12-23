import type { LearnLesson } from "../types.ts";

export const lesson: LearnLesson = {
  slug: "dates",
  title: "Working with dates",
  summary: "Pick rows by date, and count the days between two dates.",
  blocks: [
    {
      kind: "text",
      heading: "What happened this week?",
      body: `The manager asks for the orders from 4 August to 6 August. Each order has its date in \`ordered_on\`, written like \`2026-08-03\`: year, then month, then day.

In this table the date is stored as text. It still sorts correctly, because the biggest part comes first and every part always has the same number of digits. So \`<\`, \`>\`, BETWEEN and ORDER BY work, in every database. Earlier means smaller.`,
    },
    {
      kind: "cells",
      caption: "Is 2026-08-12 after 2026-08-03?",
      cells: ["2026", "08", "12"],
      cellLabels: ["year", "month", "day"],
      readouts: ["Compared with 2026-08-03"],
      steps: [
        { lit: [0], values: ["same"], note: "The years match, so look further." },
        { lit: [1], done: [0], values: ["same"], note: "The months match too." },
        { lit: [2], done: [0, 1], values: ["later"], note: "12 is more than 03, so this date is later. Written as `12-08-2026`, the day would be compared first and the order would break." },
      ],
    },
    {
      kind: "sql",
      heading: "A stretch of days",
      intro: "BETWEEN includes both ends. Change the two dates and run it again.",
      query: "SELECT id, ordered_on\nFROM orders\nWHERE ordered_on BETWEEN '2026-08-04' AND '2026-08-06'\nORDER BY ordered_on, id;",
      notes: [
        { part: "Quotes", text: "are needed. Without them, `2026-08-04` is a subtraction." },
        { part: "Dates with a time", text: "like `2026-08-06 14:30` come after `2026-08-06`, so this BETWEEN would miss them. `ordered_on < '2026-08-07'` is safer then." },
      ],
    },
    {
      kind: "sql",
      heading: "Days between, and the next day",
      intro: "Comparing works everywhere. Date arithmetic doesn't. This query uses SQLite, which runs on this page. Change `'+1 day'` to `'-1 day'`.",
      query: "SELECT ordered_on,\n  date(ordered_on, '+1 day') AS next_day,\n  julianday(ordered_on) - julianday('2026-08-01') AS days_in\nFROM orders\nWHERE student_id = 1\nORDER BY ordered_on;",
      notes: [
        { part: "date(d, '+1 day')", text: "moves a date. It handles month ends, so the day after 31 August is 1 September." },
        { part: "julianday", text: "turns a date into a day count, so that two dates can be subtracted." },
      ],
    },
    {
      kind: "list",
      heading: "The same jobs elsewhere",
      items: [
        "Days from `a` to `b`. SQLite: `julianday(b) - julianday(a)`. MySQL: `DATEDIFF(b, a)`. PostgreSQL: `b - a`.",
        "The next day. SQLite: `date(d, '+1 day')`. MySQL: `DATE_ADD(d, INTERVAL 1 DAY)`. PostgreSQL: `d + 1`.",
        "The month number. SQLite: `strftime('%m', d)`, which gives text like `'08'`. MySQL and PostgreSQL: `EXTRACT(MONTH FROM d)`, which gives the number 8.",
        "The PostgreSQL forms need a real date column, which LeetCode has. For a text column like ours, write `CAST(d AS date)`, which turns the text into a date, in place of `d`.",
      ],
    },
    {
      kind: "check",
      question: "Dates are stored as day-month-year text. Which is treated as smaller, '02-09-2026' or '15-08-2026'?",
      options: ["'15-08-2026', because August is before September", "'02-09-2026', because 0 comes before 1", "Neither, the database reports an error"],
      answer: 1,
      why: "Text is compared from the left, so the day is looked at first. No error appears, only a wrong order. Keep dates as year-month-day.",
    },
    {
      "kind": "recipe",
      "heading": "The pattern behind it",
      "intro": "A date question is like marking days on a calendar. You decide two things.",
      "same": [
        "Write dates as year, month, day.",
        "Say which days you want.",
        "Compare or count them."
      ],
      "decide": [
        "Which days",
        "What to do"
      ],
      "rows": [
        {
          "question": "Orders in the first week of August",
          "picks": [
            "1 August to 7 August",
            "list them"
          ]
        },
        {
          "question": "How long has a student been ordering?",
          "picks": [
            "first and last order",
            "count the days between"
          ]
        },
        {
          "question": "What happens the day after each order?",
          "picks": [
            "the order's date",
            "move it forward one day"
          ]
        }
      ]
    },
    {
      kind: "sqltask",
      heading: "Your turn: the last two days",
      task: "Show the **id** and **ordered_on** of orders made on or after 6 August 2026, listed by date and then by id.",
      hint: "On or after means `>=`.",
      answer: "SELECT id, ordered_on\nFROM orders\nWHERE ordered_on >= '2026-08-06'\nORDER BY ordered_on, id;",
      ordered: true,
    },
    {
      kind: "sqltask",
      heading: "Your turn: days between",
      task: "For each student who has ordered, show **student_id** and the number of days from their first order to their last. Any row order is fine.",
      hint: "Group by student. The first date is `MIN(ordered_on)` and the last is `MAX(ordered_on)`. Then use julianday on both.",
      answer: "SELECT student_id, julianday(MAX(ordered_on)) - julianday(MIN(ordered_on)) AS days\nFROM orders\nGROUP BY student_id;",
    },
  ],
  practice: [
    { title: "Rising Temperature", href: "https://leetcode.com/problems/rising-temperature/", note: "Joining each day to the day before it." },
  ],
};
