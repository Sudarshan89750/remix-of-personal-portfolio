import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms",
  description:
    "Terms of use for PhotoGigs — lawful use, account security, and how work arrangements are handled on the platform.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div style={{ padding: "80px 48px 120px", maxWidth: 720 }}>
      <div className="micro">Legal / 02</div>
      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(42px,5vw,72px)",
          marginTop: 20,
          fontWeight: 400,
          letterSpacing: "-.06em",
          lineHeight: 0.9,
        }}
      >
        Terms
      </h1>
      <p style={{ marginTop: 32, fontSize: 13, lineHeight: 1.7, color: "var(--color-soft)" }}>
        By using PhotoGigs you agree to use the network lawfully, keep your account secure, and treat other members
        with respect. A business posts a job, talent applies with a proposal, and the business accepts to assign
        the job. Payments, chat, and disputes inside the product are not live yet. We may suspend accounts that
        abuse the service or violate local law.
      </p>
      <p style={{ marginTop: 20 }}>
        <Link href="/" className="btn-dark">
          Back home <span>↗</span>
        </Link>
      </p>
    </div>
  );
}
