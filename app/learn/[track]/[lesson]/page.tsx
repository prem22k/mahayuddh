import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { getLearnLesson, outlines } from "@/lib/learn";

export const dynamicParams = false;

type Params = { params: Promise<{ track: string; lesson: string }> };

export function generateStaticParams() {
  return outlines().flatMap((t) => t.parts.flatMap((p) => p.lessons.map((l) => ({ track: t.slug, lesson: l.slug }))));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { track, lesson } = await params;
  const found = getLearnLesson(track, lesson);
  return found ? { title: found.lesson.title, description: found.lesson.summary } : {};
}

export default async function LearnLessonPage({ params }: Params) {
  const { track, lesson } = await params;
  const found = getLearnLesson(track, lesson);
  if (!found) notFound();
  return <LearnLessonView key={`${track}/${lesson}`} {...found} />;
}
