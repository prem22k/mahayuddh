import type { Metadata } from "next";
import { PickLanguage } from "@/components/learn/PickLanguage";
import { SAMPLES } from "@/content/learn/languages";
import { outlines, readSnippet } from "@/lib/learn";

export const metadata: Metadata = {
  title: "Pick your language",
  description: "New to coding? Compare C++, Java and Python side by side, pick one, and learn it from the first line.",
};

export default function StartPage() {
  const basics = outlines().find((t) => t.slug === "basics")!;
  return <PickLanguage basics={basics} samples={SAMPLES.map((s) => ({ ...s, code: readSnippet("basics", s.code) }))} />;
}
