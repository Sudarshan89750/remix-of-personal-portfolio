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
    <div style={{ padding: "80px 48px 120px", maxWidth: 720 }}>
      <div className="micro">Legal / 01</div>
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
        Privacy
      </h1>
      <p style={{ marginTop: 32, fontSize: 13, lineHeight: 1.7, color: "var(--color-soft)" }}>
        PhotoGigs collects the account and profile details you provide (name, email, city, bio, skills, and rate)
        to run accounts, job posts, proposals, and notifications. Payments and chat are not live. Public marketing
        pages are what crawlers may read. We do not sell your personal data. You can update your profile while
        signed in, or ask us to delete the account.
      </p>
      <p style={{ marginTop: 20 }}>
        <Link href="/" className="btn-dark">
          Back home <span>↗</span>
        </Link>
      </p>
    </div>
  );
}
