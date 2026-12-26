import { previewPaper } from "@/components/share/PreviewPaper";
import { legible } from "@/lib/pictureText";
import { getPublicJourney } from "@/lib/data/journey.server";
import { decodePathSegment } from "@/lib/pathSegment";
import { findProfileByUsername } from "@/lib/profiles/username";
import { getServiceClient } from "@/lib/supabase/service";

const TAGLINE = "Learn DSA from zero, with your friends";

export const alt = "A personal practice journey on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Journey OG card (Step 20).
 *
 * Renders only what the public projection contains — counts and pattern names.
 * A crawler fetching this gets the same facts a visitor does, nothing more.
 */
export default async function JourneyOpengraphImage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const username = decodePathSegment((await params).username);
  const journey = await getPublicJourney(username, 30);

  if (journey && journey.questions > 0) {
    const patterns = journey.patternsList;
    return previewPaper(
      [legible(journey.username) ? { pen: `@${journey.username}` } : "Someone", " solved ", { pen: `${journey.questions} ${journey.questions === 1 ? "question" : "questions"}` }, " in 30 days."],
      patterns.length
        ? `On ${patterns.slice(0, 3).join(", ")}${patterns.length > 3 ? ` and ${patterns.length - 3} more` : ""}`
        : TAGLINE
    );
  }

  // No journey means nothing logged, or no such person. Only a real one gets named.
  const supabase = getServiceClient();
  const name = legible(journey?.username ?? (supabase ? (await findProfileByUsername(supabase, username))?.username : null));
  return previewPaper(name ? [{ pen: `@${name}` }, " is learning DSA here."] : ["Learn DSA from zero, with your friends."], name ? TAGLINE : "One page at a time.");
}
