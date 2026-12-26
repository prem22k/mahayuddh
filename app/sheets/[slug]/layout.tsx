import type { Metadata } from "next";
import { CURATED_SHEETS } from "@/lib/data/curatedSheetsData";

// The page is a client component, so its title lives here. Only our own lists are
// named: a list somebody made is theirs to share.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: CURATED_SHEETS.find((s) => s.slug === slug)?.title ?? "Question list" };
}

export default function SheetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
