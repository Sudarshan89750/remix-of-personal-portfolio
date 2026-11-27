import Link from "next/link";
import { notFound } from "next/navigation";
import { LoanApply } from "@/components/loan-apply";
import { loanBySlug, rupees, LOANS, LOAN_SECTORS } from "@/lib/loans";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return LOANS.map((loan) => ({ slug: loan.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const product = loanBySlug((await params).slug);
  if (!product) return {};
  return pageMetadata({
    title: `${product.name} loan`,
    description: `${product.summary} File a request. It is not an approval.`,
    path: `/loans/${product.slug}`,
  });
}

export default async function LoanDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = loanBySlug((await params).slug);
  if (!product) notFound();

  return (
    <div className="hour-page" style={{ padding: "clamp(48px, 8vw, 96px) clamp(20px, 4vw, 48px) 96px" }}>
      <Link href="/loans" className="micro">
        Loans
      </Link>
      <div className="micro" style={{ marginTop: 28 }}>
        {LOAN_SECTORS[product.kind]}
      </div>
      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(48px, 6vw, 88px)",
          fontWeight: 400,
          letterSpacing: "-.02em",
          lineHeight: 0.9,
          marginTop: 12,
        }}
      >
        {product.name}
      </h1>
      <p style={{ marginTop: 24, maxWidth: "42ch", fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)" }}>
        {product.summary} Between {rupees(product.minAmount)} and {rupees(product.maxAmount)}, over {product.minTenure} to {product.maxTenure} months.
      </p>
      <LoanApply product={product} />
    </div>
  );
}
