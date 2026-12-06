import { ImageResponse } from "next/og";

export const alt = "PhotoGigs. Post the brief. Hire the creator.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f5f6f3",
          color: "#151815",
          padding: "64px 72px",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 20,
            fontWeight: 600,
            color: "#7c837d",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 11,
                background: "#174e43",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "Georgia, serif",
                fontSize: 20,
              }}
            >
              P
            </div>
            <span style={{ color: "#151815", fontWeight: 700 }}>PhotoGigs</span>
          </div>
          <span>Creator hiring · India</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 72,
              lineHeight: 1.02,
              letterSpacing: -2.5,
              maxWidth: 920,
              fontWeight: 650,
            }}
          >
            Post the brief. Hire the creator.
          </div>
          <div style={{ fontSize: 26, color: "#7c837d", maxWidth: 720, fontWeight: 400 }}>
            Content creators, social managers, editors, writers, and designers — budget and city first.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 18,
            fontWeight: 600,
            color: "#151815",
          }}
        >
          <span
            style={{
              background: "#174e43",
              color: "#f7faf7",
              padding: "8px 16px",
              borderRadius: 999,
            }}
          >
            Join
          </span>
          <span style={{ color: "#7c837d", fontWeight: 500 }}>photogigs · brief · propose · hire</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
