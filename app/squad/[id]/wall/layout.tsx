import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Squad wall" };

export default function WallLayout({ children }: { children: React.ReactNode }) {
  return children;
}
