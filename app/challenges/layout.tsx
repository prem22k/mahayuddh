import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Challenges" };

export default function ChallengesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
