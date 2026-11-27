import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description:
    "How PhotoGigs collects and uses account and profile data for the talent network. We do not sell personal data.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div style={{ padding: "clamp(48px, 8vw, 80px) clamp(20px, 4vw, 48px) 96px", maxWidth: 720 }}>
      <div className="micro">Legal / 01</div>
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
        Privacy
      </h1>
      <p style={{ marginTop: 32, fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)" }}>
        PhotoGigs collects the account and profile details you provide (name, email, city, bio, skills, and rate)
        to run accounts, job posts, proposals, job notes, invites, reviews, and loan requests (amount, tenure, city, and purpose). Payment is arranged between the people on the job. Public marketing
        pages are what crawlers may read. We do not sell your personal data. You can update your profile while
        signed in, or <Link href="/contact" style={{ borderBottom: "1px solid currentColor" }}>ask us</Link> to delete the account.
      </p>
      <p style={{ marginTop: 20 }}>
        <Link href="/" className="btn-dark">
          Back home
        </Link>
      </p>
    </div>
  );
}
