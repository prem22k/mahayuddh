import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Signing you in" };

export default function FinishLayout({ children }: { children: React.ReactNode }) {
  return children;
}
