"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, FieldError, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";
import { loanRequestError, rupees, type LoanProduct } from "@/lib/loans";
import { sbCreateLoanApplication } from "@/lib/supabase-data";

export function LoanApply({ product }: { product: LoanProduct }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return null;

  if (!user) {
    const next = encodeURIComponent(`/loans/${product.slug}`);
    return (
      <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 14, maxWidth: 420 }}>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)" }}>
          You need a PhotoGigs account to file a loan request. Browsing products stays public.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <Link href={`/login?next=${next}`} className="btn-dark">
            Sign in to apply
          </Link>
          <Link href={`/signup?next=${next}`} className="btn-secondary" style={{ display: "inline-flex", alignItems: "center" }}>
            Create an account
          </Link>
        </div>
      </div>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get("amount"));
    const tenureMonths = Number(form.get("tenure"));
    const city = String(form.get("city") ?? "");
    const purpose = String(form.get("purpose") ?? "");
    const problem = loanRequestError(product, { amount, tenureMonths, city, purpose });
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      await sbCreateLoanApplication({
        product: product.slug,
        amount,
        tenureMonths,
        city: city.trim(),
        purpose: purpose.trim(),
      });
      router.push("/loans?sent=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not file the request.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 18, maxWidth: 480 }}>
      <FieldError>{error}</FieldError>
      <Input
        name="amount"
        label={`Amount, ${rupees(product.minAmount)} to ${rupees(product.maxAmount)}`}
        type="number"
        required
        min={product.minAmount}
        max={product.maxAmount}
        step={1000}
      />
      <Input
        name="tenure"
        label={`Months, ${product.minTenure} to ${product.maxTenure}`}
        type="number"
        required
        min={product.minTenure}
        max={product.maxTenure}
        step={1}
      />
      <Input name="city" label="City" required maxLength={80} autoComplete="address-level2" />
      <label className="block">
        <span className="meta mb-2 block text-[10px]">What the money is for</span>
        <textarea name="purpose" required minLength={8} maxLength={500} rows={4} className="input-field w-full" />
      </label>
      <Button type="submit" variant="join" disabled={busy}>
        {busy ? "Filing" : "File the request"}
      </Button>
      <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--color-soft)" }}>
        Filing a request does not approve it, quote a rate, or move any money.
      </p>
    </form>
  );
}
