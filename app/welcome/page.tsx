import type { Metadata } from "next";
import { CountVisit } from "@/components/landing/CountVisit";
import { bookIndex } from "@/components/landing/facts";
import { Landing } from "@/components/landing/Landing";
import type { LevelPeek } from "@/components/landing/Tryouts";
import { setup } from "@/content/learn/sql/data";
import { levels } from "@/content/primers/sliding-window/levels";
import type { LessonLevel } from "@/content/primers/types";
import { courses } from "@/lib/learn";
import { getPatternSet, patternEntries, sqlEntries } from "@/lib/practice";
import { rewindSeason } from "@/lib/rewindSeason";

// Built again once a day, so that the New Year part comes and goes by itself.
export const revalidate = 86400;

const title = "Mahayuddh: learn coding, DSA and SQL from zero, with your friends";
const description = "A book called How I Learned to Code, by you. Put your name on it and run your first line of code. Free.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, type: "website" },
};

const PEEKS: [LessonLevel, string, string, string][] = [
  ["beginner", "Beginner", "I'm new to this", "Ravi wrote down how many glasses of juice he sold each day. Which 3 days in a row sold the most?"],
  ["intermediate", "Intermediate", "I can write a loop", "Find the longest piece of `pwwkew` in which no letter repeats."],
  ["advanced", "Advanced", "Show me the hard parts", "Find the biggest of every three numbers in a row, without checking all three each time."],
];

const SAME_WINDOW = ["maximum-average-subarray-i", "contains-duplicate-ii", "longest-substring-without-repeating-characters"];

// Read from the course's own table, leaving out the student with no city.
const STUDENTS = [...setup.matchAll(/\(\d+, '(\w+)',\s+'(\w+)',\s+\d\)/g)].slice(0, 4).map((m): [string, string] => [m[1], m[2]]);

function peek([value, label, hint, question]: (typeof PEEKS)[number]): LevelPeek {
  const figure = levels[value].blocks.find((b) => b.kind === "window");
  if (!figure) throw new Error(`The sliding window lesson has no picture at the ${value} level.`);
  return { value, label, hint, question, figure };
}

export default async function WelcomePage() {
  const { guide } = (await getPatternSet("sliding-window"))!;
  const patterns = (await patternEntries()).flatMap((p) => p.patterns);
  const dsa = new Set(patterns.flatMap((p) => p.questions.map((q) => q.slug))).size;
  const sqlQuestions = sqlEntries().reduce((n, g) => n + g.questions.length, 0);
  const lessons = Object.fromEntries(courses().map((c) => [c.slug, c.parts.reduce((n, p) => n + p.lessons.length, 0)]));
  const hinted = guide.questions[SAME_WINDOW[2]];

  return (
    <>
      <CountVisit />
      <Landing
        lesson={{ title: "Sliding window", href: "/primers/sliding-window", levels: PEEKS.map(peek) }}
        contents={[
          { title: "Code from zero", text: "Your first program, loops, functions, and the ready-made tools (STL). Write code and run it on the page.", count: `${lessons.basics} lessons`, href: "/learn/basics" },
          { title: "DSA patterns", text: "The ideas behind most interview questions. Each one is explained at three levels, with a picture you step through.", count: `${patterns.length} patterns`, href: "/learn/patterns" },
          { title: "SQL from zero", text: "From your first query to the questions interviewers ask. Every query runs on the page.", count: `${lessons.sql} lessons`, href: "/learn/sql" },
          { title: "Practice", text: "Questions for every pattern and every SQL topic, easiest first, with hints.", count: `${dsa + sqlQuestions} questions`, href: "/practice" },
        ]}
        recipe={{
          same: guide.same,
          decide: guide.decide.map((d) => d.name),
          rows: SAME_WINDOW.map((slug) => ({ question: guide.questions[slug].about, picks: guide.questions[slug].picks })),
        }}
        hints={{
          about: hinted.about,
          spot: hinted.spot,
          decide: guide.decide.map((d, i) => ({ name: d.name, pick: hinted.picks[i] })),
          href: `/practice/patterns/sliding-window#${SAME_WINDOW[2]}`,
        }}
        sql={{ setup, rows: STUDENTS, query: "select name, city\nfrom students\nwhere city = 'Hyderabad'\norder by name;" }}
        index={await bookIndex()}
        season={rewindSeason()}
      />
    </>
  );
}
