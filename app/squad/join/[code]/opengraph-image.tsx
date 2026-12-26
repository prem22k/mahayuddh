import { previewPaper } from "@/components/share/PreviewPaper";
import { cut, legible } from "@/lib/pictureText";
import { getServiceClient } from "@/lib/supabase/service";

export const alt = "A squad invite on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Invite OG card.
 *
 * When an invite link is pasted into WhatsApp / Discord / Twitter, THIS is the
 * product — a stranger's whole first impression. So it carries the squad's
 * real name, real size, and who is in it, in the same visual language as the
 * app. A generic brand card would waste the only free-marketing surface that
 * targets exactly the right people (the inviter's own groups).
 *
 * Deliberately does NOT count an open: link scrapers fetch this on every
 * paste, and an open is a human act. Counting scrapes would tell members
 * their pitch is being read when it is only being unfurled.
 */
export default async function InviteOpengraphImage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const code = ((await params).code || "").trim().toUpperCase();

  let name: string | null = null;
  let memberCount = 0;
  let names: string[] = [];
  if (/^[A-Z0-9]{8}$/.test(code)) {
    const supabase = getServiceClient();
    if (supabase) {
      const { data: squad } = await supabase
        .from("squads")
        .select("id, name")
        .eq("invite_code", code)
        .maybeSingle();
      if (squad) {
        name = legible((squad as { name: string }).name);
        const { count } = await supabase
          .from("squad_members")
          .select("squad_id", { count: "exact", head: true })
          .eq("squad_id", (squad as { id: string }).id);
        memberCount = count ?? 0;
        const { data: sample } = await supabase
          .from("squad_members")
          .select("profile:user_id (username)")
          .eq("squad_id", (squad as { id: string }).id)
          .order("joined_at", { ascending: true })
          .limit(3);
        names = ((sample ?? []) as { profile: { username: string } | { username: string }[] }[])
          .map((r) => (Array.isArray(r.profile) ? r.profile[0] : r.profile)?.username)
          .filter((n): n is string => !!legible(n))
          .map((n) => cut(n, 16));
      }
    }
  }

  const more = memberCount - names.length;
  const list = more > 0 ? `${names.join(", ")} and ${more} more` : names.join(", ").replace(/, ([^,]*)$/, " and $1");

  return previewPaper(
    name ? ["You're invited to ", { pen: name }, "."] : ["You're invited to a squad."],
    memberCount
      ? `${memberCount} ${memberCount === 1 ? "person is" : "people are"} in it${names.length ? `: ${list}` : ""}`
      : "Solve the same questions as your friends, then compare."
  );
}
