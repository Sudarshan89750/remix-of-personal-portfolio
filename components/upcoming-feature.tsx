import Link from "next/link";
import { UPCOMING } from "@/lib/upcoming";

export function UpcomingFeature({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  return (
    <div className="hour-page upcoming-plate">
      <div className="upcoming-frame">
        <img
          src="https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=1400&q=80"
          alt="A camera on a wooden table"
        />
        <span className="upcoming-index">NOT LIVE</span>
      </div>
      <div>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontWeight: 400,
            fontSize: "clamp(40px, 5vw, 68px)",
            lineHeight: 0.92,
            letterSpacing: "-.04em",
            maxWidth: "14ch",
          }}
        >
          {title}
        </h1>
        <p style={{ marginTop: 18, maxWidth: "42ch", color: "var(--color-soft)", fontSize: 16, lineHeight: 1.6 }}>
          {detail} Posting work, applying, and accepting a proposal are live.
        </p>
        <ol style={{ marginTop: 36, listStyle: "none", padding: 0, maxWidth: 560 }}>
          {UPCOMING.map((item, index) => (
            <li key={item.name} style={{ borderTop: "1px solid var(--color-line)", padding: "16px 0", display: "grid", gridTemplateColumns: "48px 1fr", gap: 16 }}>
              <span className="meta">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, letterSpacing: "-.03em" }}>{item.name}</div>
                <p style={{ marginTop: 6, color: "var(--color-soft)", fontSize: 16, lineHeight: 1.6 }}>{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <div style={{ marginTop: 28, display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          <Link href="/signup" className="btn-dark">
            Create account
          </Link>
          <Link href="/" className="meta" style={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
