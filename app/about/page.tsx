import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "PhotoGigs is a talent network for creators and businesses that don't fit the usual nine-to-five — post work, find talent, and hire with clarity.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="hour-page" style={{ minHeight: "100vh" }}>
      <JsonLd
        data={webPageJsonLd({
          name: "About PhotoGigs",
          description:
            "PhotoGigs is a talent network for creators and businesses that don't fit the usual nine-to-five.",
          path: "/about",
          type: "AboutPage",
        })}
      />
      <div style={{ padding: "80px 48px 120px", maxWidth: "820px" }}>
        <div className="micro">About PhotoGigs</div>
        <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4.25rem)", marginTop: "12px", maxWidth: "12ch" }}>
          A new way to work.
        </h1>
        <p style={{ marginTop: "28px", fontSize: "17px", lineHeight: 1.75, color: "var(--color-soft)", maxWidth: "48ch" }}>
          PhotoGigs is a talent network for people and businesses that don&apos;t fit inside the usual nine-to-five. Creators, hosts,
          operators, and brands meet on one paper-clear surface — post work, find talent, and hire — without the
          noise of generic gig platforms.
        </p>
        <p style={{ marginTop: "20px", fontSize: "17px", lineHeight: 1.75, color: "var(--color-soft)", maxWidth: "48ch" }}>
          We believe availability is honest, rates are stated upfront, and hiring should feel like editorial craft — not a
          race to the bottom.
        </p>
        <div style={{ marginTop: "48px", display: "flex", flexWrap: "wrap", gap: "16px" }}>
          <Link href="/signup" className="btn-dark">
            Join PhotoGigs <span>→</span>
          </Link>
          <Link href="/business" className="meta" style={{ display: "inline-flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--color-line)" }}>
            For business →
          </Link>
        </div>
      </div>
    </div>
  );
}
