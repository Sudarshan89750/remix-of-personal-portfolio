import { JsonLd } from "@/components/json-ld";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_LABEL } from "@/lib/contact";
import { breadcrumbJsonLd, pageMetadata, siteUrl } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Write to PhotoGigs at photogigsindia@gmail.com or call +91 93599 01709.",
  path: "/contact",
  keywords: ["PhotoGigs contact", "photogigsindia@gmail.com", "photography jobs India"],
});

export default function ContactPage() {
  return (
    <div className="hour-page" style={{ minHeight: "100vh" }}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            name: "Contact PhotoGigs",
            description: "Email and phone for PhotoGigs.",
            url: `${siteUrl()}/contact`,
            mainEntity: {
              "@type": "Organization",
              name: "PhotoGigs",
              email: CONTACT_EMAIL,
              telephone: CONTACT_PHONE,
              areaServed: "IN",
            },
          },
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ]}
      />
      <div style={{ padding: "clamp(48px, 8vw, 80px) clamp(20px, 4vw, 48px) 96px", maxWidth: "720px" }}>
        <div className="micro">Contact / 01</div>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(42px, 5vw, 72px)",
            fontWeight: 400,
            letterSpacing: "-.02em",
            lineHeight: 0.9,
            marginTop: 16,
            maxWidth: "12ch",
          }}
        >
          Write or call.
        </h1>
        <p style={{ marginTop: 28, fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)", maxWidth: "42ch" }}>
          Accounts, a job, a loan request, or the account you want removed. Use either line.
        </p>
        <div style={{ marginTop: 48, display: "flex", flexDirection: "column", gap: 28 }}>
          <div>
            <div className="micro">Email</div>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              style={{
                display: "inline-block",
                marginTop: 10,
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(28px, 4vw, 40px)",
                letterSpacing: "-.04em",
                lineHeight: 1.15,
                borderBottom: "1px solid var(--color-line)",
              }}
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <div>
            <div className="micro">Phone</div>
            <a
              href={`tel:${CONTACT_PHONE}`}
              style={{
                display: "inline-block",
                marginTop: 10,
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(28px, 4vw, 40px)",
                letterSpacing: "-.04em",
                lineHeight: 1.15,
                borderBottom: "1px solid var(--color-line)",
              }}
            >
              {CONTACT_PHONE_LABEL}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
