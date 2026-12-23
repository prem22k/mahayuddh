import { ImageResponse } from "next/og";
import { getPublicJourney } from "@/lib/data/journey.server";
import { decodePathSegment } from "@/lib/pathSegment";

export const alt = "A personal practice journey on Mahayuddh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Journey OG card (Step 20).
 *
 * Renders only what the public projection contains — counts and durations.
 * A crawler fetching this gets the same facts a visitor does, nothing more.
 */
export default async function JourneyOpengraphImage({
  params,
}: {
  params: { username: string };
}) {
  const journey = await getPublicJourney(decodePathSegment(params.username), 30);

  const cells = journey
    ? [
        { label: "BATTLES", value: String(journey.battlesStarted) },
        { label: "SOLVES", value: String(journey.solved) },
        { label: "PATTERNS", value: String(journey.patterns) },
        { label: "APPROACHES", value: String(journey.approachesWritten) },
      ]
    : [];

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
          LAST 30 DAYS
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 72, fontWeight: 800, color: "#1f2533", lineHeight: 1.05 }}>
            @{journey?.username ?? params.username}
          </div>
          {journey?.summary ? (
            <div style={{ fontSize: 30, color: "#474e5e" }}>{journey.summary}</div>
          ) : null}
        </div>

        <div style={{ display: "flex", gap: 40 }}>
          {cells.map((c) => (
            <div key={c.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontSize: 44, fontWeight: 800, color: "#1f2533" }}>{c.value}</div>
              <div style={{ fontSize: 20, letterSpacing: 2, color: "#474e5e" }}>
                {c.label}
              </div>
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