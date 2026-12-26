import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        // "/$" is the root redirect; /_next/ is the styling those pages need.
        allow: ["/$", "/welcome", "/privacy", "/terms", "/login", "/_next/", "/opengraph-image", "/*/opengraph-image"],
        disallow: "/",
      },
      // Link preview bots obey robots.txt: they must be able to follow a shared
      // link to the login page that carries its title and picture.
      {
        userAgent: ["Twitterbot", "LinkedInBot", "facebookexternalhit", "WhatsApp", "Slackbot", "Discordbot", "TelegramBot"],
        allow: "/",
        disallow: "/api/",
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
