import { ImageResponse } from "next/og";
import { getPublicPrimer } from "@/lib/data/primersPublic";

export const alt = "A pattern primer on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Primer OG card (Step 20).
 *
 * Squad primers fall through to a generic card. A crawler has no session, so
 * rendering a squad primer's title or pattern here would publish something the
 * squad deliberately kept inside the group.
 */
export default async function PrimerOpengraphImage({
  params,
}: {
  params: { slug: string };
}) {
  const primer = await getPublicPrimer(params.slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fbfaf7",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 26, fontWeight: 700, color: "#855600" }}>
          {primer ? primer.pattern.toUpperCase() : "PATTERN LESSON"}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 68, fontWeight: 800, color: "#1f2533", lineHeight: 1.06 }}>
            {primer?.title ?? "A lesson on Mahayuddh"}
          </div>
          {primer?.recognize_when?.length ? (
            <div style={{ fontSize: 28, color: "#474e5e" }}>
              {primer.recognize_when[0]}
            </div>
          ) : (
            <div style={{ fontSize: 28, color: "#474e5e" }}>
              Recognize it, model it, then solve it.
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 40 }}>
          {primer?.starter_slugs?.slice(0, 3).map((s) => (
            <div
              key={s}
              style={{
                fontSize: 22,
                color: "#474e5e",
                border: "1px solid #cbc9c5",
                borderRadius: 999,
                padding: "8px 18px",
              }}
            >
              {s}
            </div>
          ))}
        </div>

        <div style={{ fontSize: 26, fontWeight: 700, color: "#474e5e" }}>
          Mahayuddh: learn DSA from zero, with your friends
        </div>
      </div>
    ),
    { ...size }
  );
}
