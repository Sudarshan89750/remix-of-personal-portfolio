import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "PhotoGigs is a creator marketplace in India: hire content creators, social managers, and editors.",
  path: "/about",
});

const STEPS = [
  "Post the city, date, category, and budget.",
  "Talent sends a price and a short note.",
  "You accept one proposal. Notes stay on the job.",
  "You pay each other the agreed price — nothing is charged on this site.",
];

const body = { marginTop: 16, fontSize: 16, lineHeight: 1.7, color: "var(--color-soft)", maxWidth: "56ch" } as const;
const section = { marginTop: 56, paddingTop: 28, borderTop: "1px solid var(--color-line)" } as const;

export default function AboutPage() {
  return (
    <div className="hour-page" style={{ minHeight: "100vh" }}>
      <JsonLd
        data={[
          webPageJsonLd({
            name: "About PhotoGigs",
            description:
              "PhotoGigs is a creator marketplace in India. Members hire content creators, social media managers, editors, writers, and designers through jobs and proposals.",
            path: "/about",
            type: "AboutPage",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <div style={{ padding: "clamp(48px, 8vw, 80px) clamp(20px, 4vw, 48px) 96px", maxWidth: 760 }}>
        <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4.25rem)", maxWidth: "14ch" }}>Who we are</h1>
        <p style={{ ...body, marginTop: 28 }}>
          PhotoGigs is a marketplace for social and content work in India. A client posts a job. A
          creator, editor, or social manager sends a price. One proposal gets accepted.
        </p>

        <section style={section}>
          <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}>How a job gets filled</h2>
          <ul style={{ ...body, listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            {STEPS.map((item) => (
              <li key={item} style={{ paddingLeft: 20, position: "relative", color: "var(--color-ink)" }}>
                <span
                  aria-hidden="true"
                  style={{ position: "absolute", left: 0, top: "0.7em", width: 8, height: 1, background: "var(--color-ink)" }}
                />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section style={section}>
          <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}>One account, both sides</h2>
          <p style={body}>
            Every member can post a brief and apply to someone else&apos;s. Sign-up type only sets
            your starting preference. Public browse shows open jobs and approved talent; posting and
            applying need a signed-in session.
          </p>
        </section>

        <section style={section}>
          <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}>Loans</h2>
          <p style={body}>
            Gear, studio, assignment float, and a few personal loan requests sit on a separate page.
            Filing one is not an approval and does not move money.
          </p>
        </section>

        <div style={{ marginTop: 56, display: "flex", flexWrap: "wrap", gap: 16 }}>
          <Link href="/signup" className="btn-dark">
            Join PhotoGigs
          </Link>
          <Link
            href="/browse"
            className="meta"
            style={{ display: "inline-flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--color-line)" }}
          >
            Browse the board
          </Link>
        </div>
      </div>
    </div>
  );
}
