"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { loanBySlug, rupees } from "@/lib/loans";
import { sbMyLoans, type LoanApplication } from "@/lib/supabase-data";

export function MyLoans({ sent }: { sent: boolean }) {
  const { user, loading } = useAuth();
  const [rows, setRows] = useState<LoanApplication[] | null>(null);

  useEffect(() => {
    if (!user) return;
    sbMyLoans()
      .then(setRows)
      .catch(() => setRows([]));
  }, [user]);

  if (loading || !user) return null;

  return (
    <section style={{ marginTop: 72 }}>
      <div className="micro">Your requests</div>
      {sent ? (
        <p style={{ marginTop: 16, fontSize: 16, lineHeight: 1.6 }}>The request is filed. It is not an approval.</p>
      ) : null}
      {rows && rows.length === 0 ? (
        <p style={{ marginTop: 16, color: "var(--color-soft)" }}>Nothing filed yet.</p>
      ) : null}
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column" }}>
        {(rows ?? []).map((row) => {
          const product = loanBySlug(row.product);
          return (
            <Link
              key={row.id}
              href={`/loans/${row.product}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 16,
                borderBottom: "1px solid var(--color-line)",
                padding: "18px 0",
                color: "inherit",
                textDecoration: "none",
              }}
            >
              <div>
                <div className="name">{product?.name ?? row.product}</div>
                <div className="micro" style={{ marginTop: 4 }}>
                  {row.city} · {row.tenureMonths} months · {row.status}
                </div>
              </div>
              <div className="amt">{rupees(row.amount)}</div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
