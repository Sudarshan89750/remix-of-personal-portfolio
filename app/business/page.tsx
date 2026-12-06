import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "For business",
  description:
    "Hire content creators, social managers, and editors on PhotoGigs. Review proposals and accept one.",
  path: "/business",
  keywords: [
    "hire freelancers India",
    "campaign talent Mumbai",
    "event staffing",
    "PhotoGigs business",
  ],
});

const STEPS = [
  { n: "01", title: "Post the brief", body: "Skill, city, date, and budget for reels, calendars, edits, or launches." },
  { n: "02", title: "Read proposals", body: "Creators answer with a price and a short note. Compare on merit." },
  { n: "03", title: "Accept one", body: "Say yes once. Pay each other off-site. Keep the thread on the job." },
];

export default function BusinessPage() {
  return (
    <div className="hour-page" style={{ minHeight: "100vh" }}>
      <JsonLd
        data={[
          webPageJsonLd({
            name: "PhotoGigs for business",
            description: "Hire creators and social talent, review proposals, accept one.",
            path: "/business",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "For business", path: "/business" },
          ]),
        ]}
      />
      <div style={{ padding: "clamp(48px, 8vw, 80px) clamp(20px, 4vw, 48px) 96px" }}>
        <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", maxWidth: "14ch" }}>
          Post the job. Accept one creator.
        </h1>
        <p style={{ marginTop: "24px", maxWidth: "44ch", color: "var(--color-soft)", fontSize: "16px", lineHeight: 1.7 }}>
          Brands and teams use PhotoGigs to hire content creators, social media managers, editors,
          writers, and designers — people who already work on their own terms.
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
            Create account
          </Link>
          <Link href="/login?next=/work" className="meta" style={{ display: "inline-flex", alignItems: "center", padding: "16px 0" }}>
            Sign in to the work board
          </Link>
        </div>
      </div>
    </div>
  );
}
