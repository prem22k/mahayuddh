import type { Metadata } from "next";
import { ReviewTab } from "@/components/practice/ReviewTab";

export const metadata: Metadata = { title: "Review" };

export default function PracticeReviewPage() {
  return <ReviewTab />;
}
