import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoursePage } from "@/components/learn/CoursePage";
import { courses, easyStartCount } from "@/lib/learn";

export const dynamicParams = false;

type Params = { params: Promise<{ track: string }> };

export const generateStaticParams = () => courses().map((c) => ({ track: c.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { track } = await params;
  const course = courses().find((c) => c.slug === track);
  return course ? { title: course.title, description: course.intro } : {};
}

export default async function LearnCoursePage({ params }: Params) {
  const { track } = await params;
  if (!courses().some((c) => c.slug === track)) notFound();
  return <CoursePage courses={courses()} slug={track} easyStart={easyStartCount()} />;
}
