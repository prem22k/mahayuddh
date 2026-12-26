import type { Metadata } from "next";

// The page is a client component, so its title lives here. A plain title would drop
// the site's name from the pages under it, so the template is said again.
export const metadata: Metadata = { title: { default: "Your squad", template: "%s | Mahayuddh" } };

export default function SquadLayout({ children }: { children: React.ReactNode }) {
  return children;
}
