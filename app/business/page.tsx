import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "For business",
  description:
    "Hire creative talent in India with PhotoGigs — post briefs, review proposals, and assign people for campaigns, events, hospitality, and retail.",
  path: "/business",
  keywords: [
    "hire freelancers India",
    "campaign talent Mumbai",
    "event staffing",
    "PhotoGigs business",
  ],
});

const STEPS = [
  { n: "01", title: "Post work", body: "Brief campaigns, events, hospitality shifts, or retail launches in minutes." },
  { n: "02", title: "Discover talent", body: "After you sign in, search the directory by skill, city, and rate." },
  { n: "03", title: "Hire from proposals", body: "Review applications on the job, accept the right talent, and assign the work." },
];

export default function BusinessPage() {
  return (
    <div className="hour-page" style={{ minHeight: "100vh" }}>
      <JsonLd
        data={webPageJsonLd({
          name: "PhotoGigs for business",
          description: "Hire creative talent in India — post work, review proposals, assign.",
          path: "/business",
        })}
      />
      <div style={{ padding: "80px 48px 120px" }}>
        <div className="micro">For business</div>
        <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", marginTop: "12px", maxWidth: "14ch" }}>
          Hire outside the frame.
        </h1>
        <p style={{ marginTop: "24px", maxWidth: "44ch", color: "var(--color-soft)", fontSize: "16px", lineHeight: 1.7 }}>
          Brands, venues, and operators use PhotoGigs to staff experiences, content, and operations with people who already work
          on their own terms.
        </p>

        <ul style={{ marginTop: "56px", listStyle: "none", padding: 0 }}>
          {STEPS.map((step) => (
            <li key={step.n} style={{ borderTop: "1px solid var(--color-line)" }}>
              <div className="work-item" style={{ display: "grid", gridTemplateColumns: "64px 1fr", gap: "24px", padding: "28px 0" }}>
                <span className="meta">{step.n}</span>
                <div>
                  <h2 style={{ fontSize: "1.85rem" }}>{step.title}</h2>
                  <p style={{ marginTop: "10px", color: "var(--color-soft)", maxWidth: "46ch" }}>{step.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: "48px", display: "flex", flexWrap: "wrap", gap: "16px" }}>
          <Link href="/signup?type=business&next=/work/new" className="btn-dark">
            Create account <span>→</span>
          </Link>
          <Link href="/login?next=/work" className="meta" style={{ display: "inline-flex", alignItems: "center", padding: "16px 0" }}>
            Sign in to the work board →
          </Link>
        </div>
      </div>
    </div>
  );
}
