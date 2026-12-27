import type { Metadata } from "next";

// The page is a client component, so its title lives here.
export const metadata: Metadata = { title: "Set up your account" };

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
