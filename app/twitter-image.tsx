import { ImageResponse } from "next/og";

export const alt = "PhotoGigs. Post a job. Hire a photographer.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function TwitterImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F4F1E9",
          color: "#141413",
          padding: "64px 72px",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#6F6B64",
          }}
        >
          <span>PhotoGigs</span>
          <span>Mumbai / India</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 88, lineHeight: 0.9, letterSpacing: -3, maxWidth: 900 }}>
            Work. When you want.
          </div>
          <div style={{ fontSize: 28, color: "#6F6B64", maxWidth: 720, fontFamily: "sans-serif" }}>
            Talent network for creators & businesses outside the nine-to-five.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 20,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#6F6B64",
          }}
        >
          photogigs · hire · propose · assign
        </div>
      </div>
    ),
    { ...size }
  );
}
