import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { TRACK, type Plate } from "@/components/cover/plate";
import { VIEWS, type Look, type View } from "@/components/cover/scene";
import { stampCover } from "@/components/cover/stamp";
import type { Cut } from "@/components/cover/widths";
import { pictureFonts } from "@/lib/pictureFonts";

const FAMILY: Record<Cut, string> = { title: "Title", small: "Book" };
/** Baseline from the top of a line as tall as its type, in ems: Literata's ascent and descent are 1.177 and 0.308. */
const BASELINE = 0.5 + (1.177 - 0.308) / 2;

/** The plate as flat colour, as paint.ts draws it in a browser. */
function PlatePicture({ plate, view }: { plate: Plate; view: View }) {
  const { width, height, scale, x, y } = VIEWS[view];
  const marks = plate.presses.flatMap((p) =>
    p.kind === "mark"
      ? `<path transform="translate(${((p.x - x - p.size / 2) * scale).toFixed(2)} ${((p.y - y - p.size / 2) * scale).toFixed(2)}) scale(${((p.size * scale) / 24).toFixed(4)})" d="${p.d}" fill="${p.foil ? "#f00" : "#0f0"}" fill-rule="evenodd"/>`
      : []
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${marks.join("")}</svg>`;
  const words = [
    ...plate.presses.flatMap((p) => (p.kind === "words" ? { ...p, color: "#f00" } : [])),
    ...plate.print.map((p) => ({ ...p, cut: "small" as const, color: "#00f" })),
  ];
  return (
    <div style={{ width, height, display: "flex", background: "#000" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" width={width} height={height} src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`} style={{ position: "absolute", left: 0, top: 0 }} />
      {words.map((w, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            // The space after the last letter counts here, so half of it is given back.
            left: (w.x - x) * scale - 1000 + (TRACK * w.size * scale) / 2,
            top: (w.y - y - w.size * BASELINE) * scale,
            width: 2000,
            display: "flex",
            justifyContent: "center",
            whiteSpace: "nowrap",
            fontFamily: FAMILY[w.cut],
            fontSize: w.size * scale,
            lineHeight: 1,
            letterSpacing: TRACK * w.size * scale,
            color: w.color,
          }}
        >
          {w.text}
        </div>
      ))}
    </div>
  );
}

/** A stamped book as a JPEG: a photo is far smaller that way, and WhatsApp skips previews over a few hundred KB. */
export async function coverPicture(plate: Plate, look: Look, view: View): Promise<Buffer> {
  const { width, height, scale, x, y } = VIEWS[view];
  const [flat, photo] = await Promise.all([
    pictureFonts().then((fonts) => new ImageResponse(<PlatePicture plate={plate} view={view} />, { width, height, fonts }).arrayBuffer()),
    // A whole path, so the deploy can see which file to take along.
    readFile(path.join(process.cwd(), "components/cover/book.jpg")),
  ]);
  const [pressed, grey] = await Promise.all([
    sharp(Buffer.from(flat)).removeAlpha().raw().toBuffer(),
    sharp(photo)
      .extract({ left: x, top: y, width: Math.round(width / scale), height: Math.round(height / scale) })
      .resize(width, height, { fit: "fill" })
      .greyscale()
      .raw()
      .toBuffer(),
  ]);
  return sharp(stampCover({ data: grey, step: 1 }, { data: pressed, step: 3 }, width, height, view, look), { raw: { width, height, channels: 4 } })
    .removeAlpha()
    .jpeg({ quality: view === "link" ? 80 : 88, mozjpeg: true })
    .toBuffer();
}
