import { MOON, layPlate } from "@/components/cover/plate";
import { lookOf } from "@/components/cover/year";
import { coverPicture } from "@/lib/data/coverPicture.server";
import { rewindYear } from "@/lib/rewindSeason";
import { siteHost } from "@/lib/siteUrl";

export const alt = "A cloth book called The Night Shift, stamped in foil. What would yours be called?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const revalidate = 86400;

/** The picture under a link to /2026: one of the titles, and nobody's name or numbers. */
export default async function YearImage() {
  const plate = layPlate(
    { title: "The Night Shift", name: "", facts: [], foot: `${siteHost()}/${rewindYear()}`, under: "What would yours be called?" },
    Array.from({ length: 52 }, (_, week) => (week * 5) % 8),
    MOON,
    "link"
  );
  const picture = await coverPicture(plate, lookOf({ mark: "moon", present: 0 }), "link");
  return new Response(new Uint8Array(picture), { headers: { "Content-Type": contentType } });
}
