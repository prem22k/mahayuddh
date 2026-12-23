import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PracticeSet } from "@/components/practice/PracticeSet";
import { getSqlSet, practiceHref, sqlEntries } from "@/lib/practice";

type Params = { params: Promise<{ group: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sqlEntries().map((g) => ({ group: g.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const set = await getSqlSet((await params).group);
  return set ? { title: `SQL practice: ${set.title}`, description: `${set.guide.use} Practise it with hints that open one at a time.` } : {};
}

export default async function SqlGroupPracticePage({ params }: Params) {
  const set = await getSqlSet((await params).group);
  if (!set) notFound();
  const nav = [{ title: "SQL", sets: sqlEntries().map((g) => ({ slug: g.slug, title: g.title, href: practiceHref("sql", g.slug) })) }];
  return <PracticeSet set={set} nav={nav} />;
}
