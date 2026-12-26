import type { Metadata } from "next";
import { decodePathSegment } from "@/lib/pathSegment";

// The page is a client component, so its title lives here.
export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const topic = decodePathSegment((await params).topic);
  return { title: topic.charAt(0).toUpperCase() + topic.slice(1) };
}

export default function PatternLayout({ children }: { children: React.ReactNode }) {
  return children;
}
