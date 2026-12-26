import { ImageResponse } from "next/og";
import { MARK_SHAPES } from "@/components/landing/Brand";
import { pictureFonts } from "@/lib/pictureFonts";
import { siteHost } from "@/lib/siteUrl";

export const alt = "Mahayuddh: learn DSA from zero, with your friends";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const DAYS = [2, 1, 5, 1, 3, 2];

/** The link preview for the site: the headline, and the sliding window from the landing page's lesson. */
export default async function WelcomeOpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 48, background: "#eceae4", fontFamily: "Sans", color: "#1f2533" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            padding: "44px 56px",
            background: "#fbfaf7",
            border: "2px solid #cbc9c5",
            borderRadius: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "Book" }}>
              <svg width="38" height="38" viewBox="0 0 64 64">
                {MARK_SHAPES}
              </svg>
              Mahayuddh
            </div>
            <div style={{ color: "#474e5e" }}>{siteHost()}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Book", fontSize: 84, lineHeight: 1.12, letterSpacing: -2 }}>
            <div style={{ display: "flex", gap: 22 }}>
              Learn DSA
              <div style={{ display: "flex", padding: "0 10px", background: "#f8d88f", borderRadius: 6 }}>from zero,</div>
            </div>
            <div>with your friends.</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 30, lineHeight: 1.35, color: "#474e5e", width: 500 }}>Your first line of code, 23 patterns and SQL, in plain words.</div>
            <div style={{ display: "flex", position: "relative" }}>
              {DAYS.map((n, i) => (
                <div
                  key={i}
                  style={{
                    width: 76,
                    height: 76,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 34,
                    border: "1px solid #cbc9c5",
                    background: i >= 2 && i <= 4 ? "#fbeecb" : "#fbfaf7",
                  }}
                >
                  {n}
                </div>
              ))}
              <div style={{ position: "absolute", left: 148, top: -4, width: 236, height: 84, border: "5px solid #2b4bb8", borderRadius: 8 }} />
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await pictureFonts() }
  );
}
