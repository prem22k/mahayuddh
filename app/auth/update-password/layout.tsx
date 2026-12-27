import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Choose a new password" };

export default function UpdatePasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
