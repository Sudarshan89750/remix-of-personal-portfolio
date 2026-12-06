import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { MyLoans } from "@/components/my-loans";
import { LOANS, LOAN_SECTORS, rupees } from "@/lib/loans";
import { breadcrumbJsonLd, pageMetadata, webPageJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Loans",
  description:
    "Photography loans for gear, a studio, and assignment float, plus business, personal, wedding, and home loan requests. Filing one is not an approval.",
  path: "/loans",
  keywords: ["photography loan India", "camera loan", "business loan", "personal loan", "wedding loan", "home loan", "PhotoGigs loans"],
});

export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  const sent = (await searchParams).sent === "1";

  return (
    <div className="hour-page" style={{ padding: "clamp(48px, 8vw, 96px) clamp(20px, 4vw, 48px) 96px" }}>
      <JsonLd
        data={[
          webPageJsonLd({
            name: "PhotoGigs loans",
            description:
              "Photography loans for gear, a studio, and assignment float, plus business, personal, wedding, and home loan requests.",
            path: "/loans",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Loans", path: "/loans" },
          ]),
        ]}
      />
      <div className="micro">Loans / 01</div>
      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(48px, 6vw, 88px)",
          fontWeight: 400,
          letterSpacing: "-.02em",
          lineHeight: 0.9,
          marginTop: 16,
          maxWidth: "12ch",
        }}
      >
        Loans for the work, and the rest.
      </h1>
      <p style={{ marginTop: 28, maxWidth: "46ch", fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)" }}>
        Photography loans for gear, a studio, or a shoot you fund before you are paid. Business, personal,
        wedding, and home loans too. Financing comes through third-party partners, where you are eligible.
        You file a request here. Nothing is sanctioned on this page, and no rate is quoted.
      </p>

      <div style={{ marginTop: 56, display: "flex", flexDirection: "column" }}>
        {LOANS.map((loan, index) => (
          <Link key={loan.slug} href={`/loans/${loan.slug}`} className="loan-row">
            <span className="micro">0{index + 1}</span>
            <span>
              <span className="micro" style={{ display: "block", marginBottom: 8 }}>
                {LOAN_SECTORS[loan.kind]}
              </span>
              <span style={{ display: "block", fontFamily: "var(--font-serif)", fontSize: "clamp(28px, 3vw, 40px)", letterSpacing: "-.04em" }}>
                {loan.name}
              </span>
              <span style={{ display: "block", marginTop: 8, color: "var(--color-soft)", maxWidth: "46ch" }}>{loan.summary}</span>
            </span>
            <span className="loan-range micro">
              {rupees(loan.minAmount)} to {rupees(loan.maxAmount)}
              <span style={{ display: "block", marginTop: 6 }}>
                {loan.minTenure} to {loan.maxTenure} mo
              </span>
            </span>
          </Link>
        ))}
      </div>

      <MyLoans sent={sent} />
    </div>
  );
}
