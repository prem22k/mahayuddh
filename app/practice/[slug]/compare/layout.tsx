import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Compare solutions" };

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
