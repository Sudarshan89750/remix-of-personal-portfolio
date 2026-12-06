import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Page not found",
  description: "This PhotoGigs page does not exist. Go home, post work, or see what is upcoming.",
  noIndex: true,
  follow: true,
  omitCanonical: true,
});

export default function NotFound() {
  return (
    <div className="hour-page" style={{ minHeight: "70vh", padding: "clamp(40px, 8vw, 80px) clamp(16px, 4vw, 36px) 96px", maxWidth: 720 }}>
      <div className="micro">404 · PhotoGigs · India</div>
      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontWeight: 400,
          fontSize: "clamp(42px, 5vw, 72px)",
          lineHeight: 0.92,
          letterSpacing: "-.05em",
          marginTop: 14,
        }}
      >
        This page is not on the map.
      </h1>
      <p style={{ marginTop: 18, maxWidth: "42ch", color: "var(--color-soft)", fontSize: 16, lineHeight: 1.7 }}>
        The link is wrong, or the page was never published. Jobs, proposals, and the talent directory are live.
        On-site payments, community, and the marketplace are upcoming.
      </p>
      <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Link href="/" className="btn-dark">
          Home
        </Link>
        <Link href="/upcoming" className="meta" style={{ display: "inline-flex", alignItems: "center" }}>
          Upcoming
        </Link>
        <Link href="/signup" className="meta" style={{ display: "inline-flex", alignItems: "center" }}>
          Create account
        </Link>
      </div>
    </div>
  );
}
