import { ImageResponse } from "next/og";
import { site } from "@/config/site";

// The picture shown when your link is shared on Facebook, Messenger or TikTok.
// Next.js draws it from this code at build time: no design tool needed.
export const alt = `${site.name}: 1-on-1 online fitness coaching`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const { startKg, nowKg } = site.transformation;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0e1013",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700 }}>
          Fit with
          <span
            style={{
              marginLeft: 12,
              padding: "0 12px",
              borderRadius: 8,
              background: "#c8f23d",
              color: "#1a2300",
            }}
          >
            Simar
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
          <span style={{ fontSize: 120, fontWeight: 700 }}>{startKg} kg</span>
          <span style={{ fontSize: 64, color: "#c8f23d" }}>to</span>
          <span style={{ fontSize: 120, fontWeight: 700, color: "#c8f23d" }}>
            {nowKg} kg
          </span>
        </div>
        <div style={{ display: "flex", fontSize: 40, color: "rgba(255,255,255,0.8)" }}>
          Book a 1-on-1 Assessment Call
        </div>
      </div>
    ),
    size,
  );
}
