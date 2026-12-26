import type { Metadata } from "next";
import LoginClient from "./LoginClient";
import { enabledOAuthProviders } from "@/lib/auth/providers";
import { door, previewImage } from "@/lib/door";
import { rewindYear } from "@/lib/rewindSeason";

type Props = { searchParams: Promise<{ next?: string | string[] }> };

const nextOf = async (searchParams: Props["searchParams"]) => {
  const { next } = await searchParams;
  return typeof next === "string" ? next : null;
};

// Preview scrapers follow a share link's redirect to here, so this page has to
// carry that link's title and picture.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const next = await nextOf(searchParams);
  const image = previewImage(next);
  if (!image) return { title: "Sign in" };
  const name = door(next)?.title ?? "a squad invite";
  // A link to your own year asks its question in the title, a shared year under it. The others keep the site's own line.
  const ownYear = image.startsWith("/rewind/");
  const title = ownYear ? `What was your ${rewindYear()} called?` : name.charAt(0).toUpperCase() + name.slice(1);
  return {
    title,
    ...(ownYear && { description: "Your year of coding practice gets a title, like a book. What would yours be?" }),
    ...(image.startsWith("/r/") && { description: "What would yours be called?" }),
    openGraph: { title, type: "website", siteName: "Mahayuddh", images: [image] },
    twitter: { card: "summary_large_image", title, images: [image] },
  };
}

/**
 * Server half of /login: names what the visitor came for, and asks Supabase
 * which social providers are switched on (cached five minutes) so the page
 * renders with exactly those buttons, with no layout jump and no button for a
 * provider that would fail.
 */
export default async function LoginPage({ searchParams }: Props) {
  const [providers, next] = await Promise.all([enabledOAuthProviders(), nextOf(searchParams)]);
  return <LoginClient providers={providers} door={door(next)} />;
}
