import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OldSettingsLink } from "@/components/profile/OldSettingsLink";
import { ProfileSheet, profileLink } from "@/components/profile/ProfileSheet";
import { PostKit } from "@/components/ui/PostKit";
import { ShareRow } from "@/components/ui/ShareRow";
import { getProfileView } from "@/lib/data/profileRecord.server";
import { othersSee } from "@/lib/profileRecord";
import { profileHref } from "@/lib/profiles/username";
import { settingsTab } from "@/lib/settingsTabs";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your profile" };

const TEXT = "My DSA practice on Mahayuddh.";
const gold = "border-transparent bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover hover:text-on-primary";

/** Your own profile, with what only you see. */
export default async function ProfilePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Settings used to live here, and old links still point at its tabs.
  const query = new URLSearchParams(Object.entries(await searchParams).flatMap(([k, v]) => [v ?? []].flat().map((x) => [k, x])));
  if (settingsTab(`?${query}`, "")) redirect(`/settings?${query}`);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/profile");
  const view = await getProfileView(supabase, user.id, false);
  // The row of a new account is made in the browser, on the first page that opens. Sign-in would send them straight back here.
  if (!view) redirect("/onboarding?next=/profile");

  const { name, sites } = view.record;
  const path = profileHref(name);
  const artifact = { kind: "journey", id: name } as const;
  const share = othersSee(view);
  const step = view.leetcode === "prove" ? "Prove your LeetCode name" : sites?.length ? null : "Connect a site";

  return (
    <div className="mx-auto max-w-[1040px]">
      <OldSettingsLink />
      <ProfileSheet
        view={view}
        own
        actions={
          <>
            {share ? (
              <ShareRow compact path={path} text={TEXT} artifact={artifact} className={`h-11 w-full md:h-10 ${gold}`} />
            ) : (
              step && (
                <Link href="/settings#leetcode" className={`inline-flex min-h-[44px] items-center justify-center rounded-md py-2 text-center leading-5 transition-colors md:min-h-[40px] ${gold}`}>
                  {step}
                </Link>
              )
            )}
            <Link
              href="/settings"
              className="inline-flex h-11 items-center justify-center rounded-md border border-hairline-strong bg-surface px-3.5 text-[15px] font-semibold text-text-primary transition-colors hover:bg-surface-raised md:h-10"
            >
              Edit profile
            </Link>
            <Link href={path} className={profileLink}>
              See what others see
            </Link>
          </>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-hairline-strong px-4 py-4 sm:px-8">
          <Link href="/settings?tab=privacy" className={profileLink}>
            Choose what others see
          </Link>
          {share && <PostKit imageHref={`${path}/opengraph-image`} path={path} artifact={artifact} text={TEXT} />}
        </div>
      </ProfileSheet>
    </div>
  );
}
