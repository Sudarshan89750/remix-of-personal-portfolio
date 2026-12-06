"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { LOANS, loanBySlug, loanRequestError, rupees, type LoanSlug } from "@/lib/loans";
import { sbCreateLoanApplication } from "@/lib/supabase-data";

const DRAFT_KEY = "pg_loan_draft";
const RETURN_PATH = "/?loan=1#loans";

type Draft = {
  product: LoanSlug;
  amount: string;
  tenure: string;
  city: string;
  purpose: string;
};

function readDraft(): Draft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Draft;
  } catch {
    return null;
  }
}

function writeDraft(draft: Draft) {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

function clearDraft() {
  sessionStorage.removeItem(DRAFT_KEY);
}

export function HomeLoans() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [product, setProduct] = useState<LoanSlug>("gear");
  const [amount, setAmount] = useState("");
  const [tenure, setTenure] = useState("");
  const [city, setCity] = useState("");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [restored, setRestored] = useState(false);

  const selected = useMemo(() => loanBySlug(product) ?? LOANS[0], [product]);

  useEffect(() => {
    const draft = readDraft();
    if (draft && loanBySlug(draft.product)) {
      setProduct(draft.product);
      setAmount(draft.amount);
      setTenure(draft.tenure);
      setCity(draft.city);
      setPurpose(draft.purpose);
      setRestored(true);
    }
    if (params.get("loan") === "1" || window.location.hash === "#loans") {
      requestAnimationFrame(() => {
        document.getElementById("loans")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [params]);

  function currentDraft(): Draft {
    return { product, amount, tenure, city, purpose };
  }

  function goAuth(mode: "login" | "signup") {
    writeDraft(currentDraft());
    const next = encodeURIComponent(RETURN_PATH);
    router.push(mode === "login" ? `/login?next=${next}` : `/signup?next=${next}`);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMsg("");
    if (!user) {
      goAuth("login");
      return;
    }
    const amountN = Number(amount);
    const tenureN = Number(tenure);
    const problem = loanRequestError(selected, {
      amount: amountN,
      tenureMonths: tenureN,
      city,
      purpose,
    });
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      await sbCreateLoanApplication({
        product: selected.slug,
        amount: amountN,
        tenureMonths: tenureN,
        city: city.trim(),
        purpose: purpose.trim(),
      });
      clearDraft();
      setAmount("");
      setTenure("");
      setCity("");
      setPurpose("");
      setRestored(false);
      setMsg("Request filed. It is not an approval — partners review eligibility separately.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not file the request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section loan-landing" id="loans">
      <div className="section-head">
        <div>
          <p className="kicker">07 / Loans</p>
          <h2>
            Fund the kit,
            <br />
            <em>or the brief.</em>
          </h2>
        </div>
        <p className="section-lead">
          Gear, studio, assignment float, and personal requests. Browse here. Filing needs a PhotoGigs
          account — after you sign in, you return to this form.
        </p>
      </div>

      <div className="loan-landing-grid">
        <div className="loan-product-list" role="list">
          {LOANS.map((loan) => (
            <button
              key={loan.slug}
              type="button"
              role="listitem"
              className={`loan-product${product === loan.slug ? " is-on" : ""}`}
              onClick={() => setProduct(loan.slug)}
            >
              <span className="loan-product-kind">{loan.kind}</span>
              <strong>{loan.name}</strong>
              <span>
                {rupees(loan.minAmount)} – {rupees(loan.maxAmount)}
              </span>
            </button>
          ))}
        </div>

        <form className="loan-landing-form" onSubmit={onSubmit}>
          <p className="loan-form-lead">
            <strong>{selected.name}</strong> · {selected.summary}
          </p>
          {restored && user ? (
            <p className="loan-form-note">Your draft is back — finish and file when ready.</p>
          ) : null}
          {msg ? <p className="loan-form-ok">{msg}</p> : null}
          {error ? <p className="loan-form-err">{error}</p> : null}

          <label>
            <span>Amount ({rupees(selected.minAmount)} – {rupees(selected.maxAmount)})</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min={selected.minAmount}
              max={selected.maxAmount}
              step={1000}
              required
            />
          </label>
          <label>
            <span>Months ({selected.minTenure} – {selected.maxTenure})</span>
            <input
              type="number"
              value={tenure}
              onChange={(e) => setTenure(e.target.value)}
              min={selected.minTenure}
              max={selected.maxTenure}
              step={1}
              required
            />
          </label>
          <label>
            <span>City</span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              maxLength={80}
              required
              autoComplete="address-level2"
            />
          </label>
          <label>
            <span>What the money is for</span>
            <textarea
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              minLength={8}
              maxLength={500}
              rows={3}
              required
            />
          </label>

          {loading ? null : user ? (
            <button type="submit" className="button" disabled={busy}>
              {busy ? "Filing…" : "File the request"}
              <span className="arrow">→</span>
            </button>
          ) : (
            <div className="loan-auth-row">
              <button type="submit" className="button">
                Sign in to file
                <span className="arrow">→</span>
              </button>
              <Link href={`/signup?next=${encodeURIComponent(RETURN_PATH)}`} className="button light" onClick={() => writeDraft(currentDraft())}>
                Create account
              </Link>
            </div>
          )}
          <p className="loan-form-foot">
            Filing does not approve a loan, quote a rate, or move money.{" "}
            <Link href="/loans">Full loan list</Link>
          </p>
        </form>
      </div>
    </section>
  );
}
