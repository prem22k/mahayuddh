import { previewPaper } from "@/components/share/PreviewPaper";
import { getProfileYear } from "@/lib/data/profileRecord.server";
import { decodePathSegment } from "@/lib/pathSegment";
import { legible } from "@/lib/pictureText";
import { findProfileByUsername } from "@/lib/profiles/username";
import { getServiceClient } from "@/lib/supabase/service";

export const alt = "A profile on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
/** Drawn each time: a kept copy would go on showing days its owner has hidden since. */
export const dynamic = "force-dynamic";

/** The year as others see it on the page: only days a site showed us, and none when they are hidden. */
export default async function ProfilePicture({ params }: { params: Promise<{ username: string }> }) {
  const username = decodePathSegment((await params).username);
  const db = getServiceClient();
  const person = db && (await findProfileByUsername(db, username).catch(() => null));
  // A failed read still leaves a picture with the name on it.
  const year = person && (await getProfileYear(db, person.id).catch(() => null))?.year;
  const name = legible(person?.username);

  if (year && year.days > 0) {
    return previewPaper(
      [{ pen: `${year.days} ${year.days === 1 ? "day" : "days"}` }, " of practice."],
      `${name ? `@${name}` : "Someone"} on Mahayuddh, last 12 months`,
      year.rows
    );
  }
  return name
    ? previewPaper([{ pen: `@${name}` }, " is learning DSA here."], "Learn DSA from zero, with your friends")
    : previewPaper(["Learn DSA from zero, with your friends."], "One page at a time.");
}
