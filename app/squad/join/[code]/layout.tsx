import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Join a squad" };

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return children;
}
