import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = {
  title: "Contests",
  robots: { index: false, follow: false },
};

export default function ContestsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
