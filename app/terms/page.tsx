import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms",
  description:
    "Terms for PhotoGigs accounts, job posts, proposals, and off-site payment.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div style={{ padding: "clamp(48px, 8vw, 80px) clamp(20px, 4vw, 48px) 96px", maxWidth: 720 }}>
      <div className="micro">Legal / 02</div>
      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(42px,5vw,72px)",
          marginTop: 20,
          fontWeight: 400,
          letterSpacing: "-.02em",
          lineHeight: 0.9,
        }}
      >
        Terms
      </h1>
      <p style={{ marginTop: 32, fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)" }}>
        By using PhotoGigs you agree to use the network lawfully, keep your account secure, and treat other members
        with respect. A business posts a job, talent applies with a proposal, and the business accepts to assign
        the job. You can leave notes on that job, invite a photographer, and file one review each. The agreed
        price is paid between you. PhotoGigs does not take the payment. We may suspend accounts that
        abuse the service or violate local law.
      </p>
      <p style={{ marginTop: 20, fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)" }}>
        A loan page records a request: the product, an amount, a tenure, a city, and a short note. Filing it is not
        a sanction, a quoted rate, or a transfer of money.
      </p>
      <p style={{ marginTop: 20 }}>
        <Link href="/" className="btn-dark">
          Back home
        </Link>
      </p>
    </div>
  );
}
