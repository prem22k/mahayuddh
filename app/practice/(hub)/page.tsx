import type { Metadata } from "next";
import { PatternsTab } from "@/components/practice/PatternsTab";
import { outlines } from "@/lib/learn";
import { patternEntries } from "@/lib/practice";

export const metadata: Metadata = {
  title: "Practice | Mahayuddh",
  description: "Every DSA pattern with its own practice questions, easiest first, and hints that open one at a time.",
};

export default async function PracticePage() {
  return <PatternsTab parts={await patternEntries()} basics={outlines().find((t) => t.slug === "basics")!} />;
}
