import type { Metadata } from "next";
import { SqlTab } from "@/components/practice/SqlTab";
import { sqlEntries } from "@/lib/practice";

export const metadata: Metadata = {
  title: "SQL practice | Mahayuddh",
  description: "Every free LeetCode database question, in the order a beginner can solve them, with hints that open one at a time.",
};

export default function SqlPracticePage() {
  return <SqlTab groups={sqlEntries()} />;
}
