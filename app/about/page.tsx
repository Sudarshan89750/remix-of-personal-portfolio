import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "PhotoGigs is a photographer directory and a job board. Post work, apply, and accept a proposal.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="hour-page" style={{ minHeight: "100vh" }}>
      <JsonLd
        data={webPageJsonLd({
          name: "About PhotoGigs",
          description:
            "PhotoGigs lists photographers and jobs. You post a brief or you apply.",
          path: "/about",
          type: "AboutPage",
        })}
      />
      <div style={{ padding: "clamp(48px, 8vw, 80px) clamp(20px, 4vw, 48px) 96px", maxWidth: "720px" }}>
        <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4.25rem)", maxWidth: "16ch" }}>
          Photographers, and the jobs they take.
        </h1>
        <p style={{ marginTop: "28px", fontSize: "16px", lineHeight: 1.6, color: "var(--color-soft)", maxWidth: "48ch" }}>
          PhotoGigs is a directory and a job board. A client posts a brief with a city, a date, and a budget.
          A photographer applies with a price. The client accepts one proposal.
        </p>
        <p style={{ marginTop: "20px", fontSize: "16px", lineHeight: 1.6, color: "var(--color-soft)", maxWidth: "48ch" }}>
          Chat, payments, a marketplace, and hire links on Instagram or WhatsApp are not live.
          The profile and the job are.
        </p>
        <div style={{ marginTop: "48px", display: "flex", flexWrap: "wrap", gap: "16px" }}>
          <Link href="/signup" className="btn-dark">
            Join PhotoGigs
          </Link>
          <Link href="/business" className="meta" style={{ display: "inline-flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--color-line)" }}>
            For business
          </Link>
        </div>
      </div>
    </div>
  );
}
