import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

// Only the pages a signed-out visitor, and so a crawler, can open
// (lib/publicPaths.ts). Everything else redirects to /login.
export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const lastModified = new Date();
  return [
    { url: `${base}/welcome`, lastModified, priority: 1 },
    { url: `${base}/privacy`, lastModified, priority: 0.2 },
    { url: `${base}/terms`, lastModified, priority: 0.2 },
  ];
}
