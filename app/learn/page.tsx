import type { Metadata } from "next";
import { CoursePage } from "@/components/learn/CoursePage";
import { courses, easyStartCount } from "@/lib/learn";

export const metadata: Metadata = {
  title: "Learn",
  description: "Learn to program from zero in C++, Java or Python, then the patterns behind interview questions, then SQL.",
};

export default function LearnPage() {
  return <CoursePage courses={courses()} easyStart={easyStartCount()} />;
}
