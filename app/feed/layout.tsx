import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Feed" };

export default function FeedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
