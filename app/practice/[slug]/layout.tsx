import type { Metadata } from "next";
import TITLES from "@/content/practice/titles.json";
import { titleFromSlug } from "@/lib/format";

/**
 * The page is a client component, so its title lives here. Individual problem
 * pages must not become thin doorway pages in search results, hence the noindex.
 * The template is said again so the pages under this one keep the site's name.
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug.toLowerCase();
  const name = (TITLES as unknown as Record<string, [number, string, string] | undefined>)[slug]?.[1];
  return {
    title: { default: name ?? titleFromSlug(slug), template: "%s | Mahayuddh" },
    robots: { index: false, follow: false },
  };
}

export default function ProblemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
