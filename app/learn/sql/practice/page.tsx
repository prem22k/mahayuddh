import type { Metadata } from "next";
import { SqlPractice } from "@/components/learn/SqlPractice";
import { SQL_PRACTICE } from "@/content/learn/sql/practice";

export const metadata: Metadata = {
  title: "SQL practice questions",
  description: "Every free LeetCode database question, in the order a beginner can solve them.",
};

export default function SqlPracticePage() {
  return <SqlPractice groups={SQL_PRACTICE} />;
}
