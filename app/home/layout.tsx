import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Home" };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
