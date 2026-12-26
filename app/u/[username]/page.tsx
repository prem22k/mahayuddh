import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowButton } from "@/components/profile/FollowButton";
import { ProfileSheet, profileLink } from "@/components/profile/ProfileSheet";
import { PublicProfileBody } from "@/components/profile/PublicProfileBody";
import { ShareRow } from "@/components/ui/ShareRow";
import { TrackVisit } from "@/components/ui/TrackVisit";
import { getProfileView } from "@/lib/data/profileRecord.server";
import { getTeaching } from "@/lib/data/profilePublic";
import { decodePathSegment } from "@/lib/pathSegment";
import { othersSee } from "@/lib/profileRecord";
import { findProfileByUsername, profileHref } from "@/lib/profiles/username";
import { safeNext } from "@/lib/safeNext";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ username: string }> };

/** Read once for the page and its title. */
const find = cache(async (segment: string) => {
  const supabase = await createClient();
  return { supabase, person: await findProfileByUsername(supabase, decodePathSegment(segment)) };
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  const { person } = await find(username);
  if (!person) return { title: decodePathSegment(username), robots: { index: false } };
  // No counts: what this person lets others see can change after a link is shared.
  const description = "Learn DSA from zero, with your friends.";
  return { title: person.username, description, openGraph: { title: `@${person.username} on Mahayuddh`, description } };
}

/** Someone's profile as others see it. On your own name it is still what others get. */
export default async function PublicProfilePage({ params }: Params) {
  const { supabase, person } = await find((await params).username);
  if (!person) notFound();
  const [view, teaching, me] = await Promise.all([
    getProfileView(supabase, person.id, true),
    getTeaching(supabase, person.id),
    supabase.auth.getUser(),
  ]);
  if (!view) notFound();

  const { name } = view.record;
  const path = profileHref(name);
  const written = teaching.approaches.length + teaching.lessons.length > 0;

  return (
    <div className="mx-auto max-w-[1040px]">
      <Suspense fallback={null}>
        <TrackVisit artifact={`journey:${name}`} />
      </Suspense>
      {me.data.user?.id === person.id && (
        <p className="mb-4 flex flex-wrap items-baseline gap-x-2 text-[15px] leading-6 text-text-secondary">
          This is how others see your page.
          <Link href="/settings?tab=privacy" className={profileLink}>
            Choose what others see
          </Link>
        </p>
      )}
      <ProfileSheet
        view={view}
        own={false}
        actions={
          <>
            <FollowButton userId={person.id} username={name} signInHref={`/login?next=${encodeURIComponent(safeNext(path) ?? "/home")}`} className="w-full" />
            {(written || othersSee(view)) && (
              <ShareRow compact path={path} text={`@${name} on Mahayuddh.`} artifact={{ kind: "journey", id: name }} className="h-11 w-full px-4 text-sm font-semibold md:h-10" />
            )}
          </>
        }
      >
        {written && <PublicProfileBody {...teaching} />}
      </ProfileSheet>
    </div>
  );
}
