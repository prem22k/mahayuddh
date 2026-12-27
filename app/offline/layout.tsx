import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "You're offline" };

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return children;
}
