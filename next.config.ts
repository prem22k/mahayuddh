import type { NextConfig } from "next";
import path from "path";
import { securityHeaders, noStoreHeaders } from "./lib/security/headers";
import { AVATAR_HOSTS } from "./lib/security/urls";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  // No framework fingerprint on responses (control 15 hygiene).
  poweredByHeader: false,
  // PostHog reads these to name the real file and line of a crash. The code is public already, and a page never loads them.
  productionBrowserSourceMaps: true,
  images: {
    // Same hosts the avatar URL validator accepts (lib/security/urls.ts), so
    // the two can't disagree about which pictures render.
    remotePatterns: AVATAR_HOSTS.map((hostname) => ({ protocol: "https" as const, hostname })),
  },
  /** The old list of pattern lessons is now a course on the Learn page. */
  async redirects() {
    return [
      { source: "/primers", destination: "/learn/patterns", permanent: false },
      { source: "/patterns", destination: "/practice", permanent: false },
      { source: "/learn/sql/practice", destination: "/practice/sql", permanent: true },
      // Streak and new member alerts point at a squad's own address, which has no page.
      { source: "/squad/:id([0-9a-f]{8}-[0-9a-f-]{27})", destination: "/squad", permanent: false },
      // Short enough to type: printed at the foot of every shared cover.
      { source: "/:year(20\\d\\d)", destination: "/rewind?via=cover%3A:year", permanent: false },
      // One address for each place a post goes up, so a sign-up says which post it came from: /2026/linkedin, /start/whatsapp.
      { source: "/:year(20\\d\\d)/:post([a-z]{1,20})", destination: "/rewind?via=post%3A:post", permanent: false },
      { source: "/start/:post([a-z]{1,20})", destination: "/welcome?via=post%3A:post", permanent: false },
    ];
  },
  /**
   * Security response headers.
   *
   * They live here rather than in middleware on purpose: these must be on the
   * static asset responses and the error responses too, and middleware does not
   * run for `/_next/static`. The header set itself is `lib/security/headers.ts`
   * so it can be asserted in tests instead of trusted as a comment.
   */
  async headers() {
    const isDev = process.env.NODE_ENV !== "production";
    const toList = (map: Record<string, string>) =>
      Object.entries(map).map(([key, value]) => ({ key, value }));

    return [
      {
        source: "/:path*",
        headers: toList(securityHeaders({ isDev })),
      },
      {
        // Authenticated JSON must never sit in a shared cache or a service worker's
        // cache after logout.
        source: "/api/:path*",
        headers: toList(noStoreHeaders()),
      },
    ];
  },
};

export default nextConfig;