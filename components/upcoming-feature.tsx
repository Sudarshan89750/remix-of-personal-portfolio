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
    <div className="hour-page" style={{ minHeight: "70vh", padding: "72px 36px 120px" }}>
      <div className="micro">Upcoming</div>
      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontWeight: 400,
          fontSize: "clamp(40px, 5vw, 68px)",
          lineHeight: 0.92,
          letterSpacing: "-.05em",
          marginTop: 12,
          maxWidth: "14ch",
        }}
      >
        {title}
      </h1>
      <p style={{ marginTop: 18, maxWidth: "42ch", color: "var(--color-soft)", fontSize: 16, lineHeight: 1.7 }}>
        {detail} It is not live yet. Posting work, applying, and hiring through proposals are.
      </p>
      <ul style={{ marginTop: 36, listStyle: "none", padding: 0, maxWidth: 560 }}>
        {UPCOMING.map((item) => (
          <li key={item.name} style={{ borderTop: "1px solid var(--color-line)", padding: "16px 0" }}>
            <div className="meta">{item.name}</div>
            <p style={{ marginTop: 6, color: "var(--color-soft)", fontSize: 14, lineHeight: 1.6 }}>{item.detail}</p>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 28, display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Link href="/signup" className="btn-dark">
          Create account
        </Link>
        <Link href="/" className="meta" style={{ display: "inline-flex", alignItems: "center" }}>
          Home
        </Link>
      </div>
    </div>
  );
}
