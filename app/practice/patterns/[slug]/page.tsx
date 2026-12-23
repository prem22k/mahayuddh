import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PracticeSet } from "@/components/practice/PracticeSet";
import { ROADMAP, ROADMAP_PARTS } from "@/content/primers/roadmap";
import { getPatternSet, practiceHref } from "@/lib/practice";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ROADMAP.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const set = await getPatternSet((await params).slug);
  return set ? { title: `${set.title} practice questions`, description: `${set.guide.use} Practise it with hints that open one at a time.` } : {};
}

const NAV = ROADMAP_PARTS.map((p) => ({
  title: p.title,
  sets: p.patterns.map((x) => ({ slug: x.slug, title: x.pattern, href: practiceHref("patterns", x.slug) })),
}));

export default async function PatternPracticePage({ params }: Params) {
  const set = await getPatternSet((await params).slug);
  if (!set) notFound();
  return <PracticeSet set={set} nav={NAV} />;
}
