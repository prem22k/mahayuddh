import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Challenge" };

export default function ChallengeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
