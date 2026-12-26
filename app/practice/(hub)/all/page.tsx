import { Suspense } from "react";
import type { Metadata } from "next";
import { AllQuestions, RowsSkeleton } from "@/components/practice/AllQuestions";

export const metadata: Metadata = { title: "All questions" };

export default function AllQuestionsPage() {
  return (
    // The filters live in the address, which is only known in the browser.
    <Suspense fallback={<RowsSkeleton />}>
      <AllQuestions />
    </Suspense>
  );
}
