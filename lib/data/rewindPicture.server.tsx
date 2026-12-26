import { ImageResponse } from "next/og";
import { Picture } from "@/components/rewind/Picture";
import { SHAPES, type Shape } from "@/components/rewind/shapes";
import { pictureFonts } from "@/lib/pictureFonts";
import type { Rewind } from "@/lib/rewind";
import { siteHost } from "@/lib/siteUrl";

/** The year as one picture, in the site's own typefaces. */
export async function rewindPicture(r: Rewind, shape: Shape) {
  return new ImageResponse(<Picture r={r} shape={shape} host={siteHost()} />, {
    ...SHAPES[shape],
    fonts: await pictureFonts(),
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `inline; filename="mahayuddh-${r.year}.png"`,
    },
  });
}
