import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Quality gates" };

export default function ValidationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
