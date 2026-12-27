import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Write-up" };

export default function ApproachLayout({ children }: { children: React.ReactNode }) {
  return children;
}
