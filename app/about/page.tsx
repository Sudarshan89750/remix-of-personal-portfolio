import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "PhotoGigs connects talented people with work: anchors, actors, singers, influencers, photographers, models, and content creators.",
  path: "/about",
});

const PROVIDES = [
  "Find and apply for gigs",
  "Create your professional profile",
  "Connect with clients and businesses",
  "Showcase your work and talent",
  "Access financial options through our third-party partners, where eligible",
];

const body = { marginTop: 16, fontSize: 16, lineHeight: 1.7, color: "var(--color-soft)", maxWidth: "56ch" } as const;
const section = { marginTop: 56, paddingTop: 28, borderTop: "1px solid var(--color-line)" } as const;

export default function AboutPage() {
  return (
    <div className="hour-page" style={{ minHeight: "100vh" }}>
      <JsonLd
        data={webPageJsonLd({
          name: "About PhotoGigs",
          description:
            "PhotoGigs connects anchors, actors, singers, influencers, photographers, models, content creators, and other artists with people and businesses looking for talent.",
          path: "/about",
          type: "AboutPage",
        })}
      />
      <div style={{ padding: "clamp(48px, 8vw, 80px) clamp(20px, 4vw, 48px) 96px", maxWidth: 760 }}>
        <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4.25rem)", maxWidth: "14ch" }}>Who we are</h1>
        <p style={{ ...body, marginTop: 28 }}>
          PhotoGigs is a platform that connects talented people with work. We bring together anchors, actors,
          singers, influencers, photographers, models, content creators, and many other artists with people and
          businesses looking for talent.
        </p>

        <section style={section}>
          <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}>What makes us different</h2>
          <p style={body}>
            We bring everything together in one place. Find work, showcase your talent, connect with clients, and
            grow your career, all through one platform.
          </p>
        </section>

        <section style={section}>
          <h2 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}>What we provide</h2>
          <p style={body}>More opportunities. More visibility. More support.</p>
          <ul style={{ ...body, listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            {PROVIDES.map((item) => (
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

        <div style={{ marginTop: 56, display: "flex", flexWrap: "wrap", gap: 16 }}>
          <Link href="/signup" className="btn-dark">
            Join PhotoGigs
          </Link>
          <Link
            href="/loans"
            className="meta"
            style={{ display: "inline-flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--color-line)" }}
          >
            See the loans
          </Link>
          <Link
            href="/business"
            className="meta"
            style={{ display: "inline-flex", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--color-line)" }}
          >
            For business
          </Link>
        </div>
      </div>
    </div>
  );
}
