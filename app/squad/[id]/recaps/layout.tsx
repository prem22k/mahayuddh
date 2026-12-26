import type { Metadata } from "next";

// The page is a client component, so its title lives here. A plain title would drop
// the site's name from the recaps under it, so the template is said again.
export const metadata: Metadata = { title: { default: "Weekly recaps", template: "%s | Mahayuddh" } };

export default function RecapsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
