"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { subscriptionsApi } from "@/lib/api";
import type { MembershipPlan } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";

export default function SubscriptionPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const list = await subscriptionsApi.plans();
        if (!cancelled) setPlans(list);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load plans.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  if (authLoading || !user) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spinner />
      </div>
    );
  }

  const current = user.membership_tier || "free";

  return (
    <div className="app-page" style={{ maxWidth: 880 }}>
      <div className="dash-head">
        <div>
          <div className="micro">Membership</div>
          <h1 className="dash-title">Subscription</h1>
          <p className="meta" style={{ marginTop: 8 }}>
            Current plan: <strong style={{ color: "var(--color-ink)" }}>{current}</strong>
          </p>
        </div>
      </div>

      <p
        className="meta"
        style={{
          marginBottom: 28,
          padding: "14px 16px",
          border: "1px solid var(--color-line)",
          background: "var(--color-paper2)",
        }}
      >
        Plans are listed. Checkout is upcoming, so nothing is charged.{" "}
        <Link href="/upcoming" style={{ borderBottom: "1px solid currentColor" }}>
          See what else is upcoming
        </Link>
        .
      </p>

      {error ? <p style={{ marginBottom: 16, color: "var(--color-destructive)" }}>{error}</p> : null}

      {loading ? (
        <div style={{ padding: 48, display: "flex", justifyContent: "center" }}>
          <Spinner />
        </div>
      ) : (
        <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
          {plans.map((plan) => {
            const isCurrent = plan.id === current;
            return (
              <article
                key={plan.id}
                style={{
                  border: "1px solid var(--color-line)",
                  padding: 24,
                  background: plan.isPopular ? "var(--color-paper2)" : "transparent",
                }}
              >
                <div className="micro">{plan.isPopular ? "Popular" : "Plan"}</div>
                <h2 style={{ fontSize: "1.75rem", marginTop: 8 }}>{plan.name}</h2>
                <p style={{ marginTop: 12, fontSize: "1.5rem" }}>
                  {plan.price <= 0 ? "₹0" : `₹${Number(plan.price).toLocaleString("en-IN")}`}
                  <span className="meta"> / mo</span>
                </p>
                {plan.trialDurationDays ? (
                  <p className="meta" style={{ marginTop: 6 }}>
                    {plan.trialDurationDays}-day trial (upcoming)
                  </p>
                ) : null}
                <ul style={{ marginTop: 20, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 8 }}>
                  {(plan.features ?? []).map((f) => (
                    <li key={f} style={{ fontSize: 14, lineHeight: 1.5 }}>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="dash-chip"
                  disabled
                  style={{
                    marginTop: 24,
                    width: "100%",
                    minHeight: 44,
                    opacity: isCurrent ? 1 : 0.85,
                    cursor: "not-allowed",
                  }}
                  title="Checkout is upcoming"
                >
                  {isCurrent ? "Current plan" : "Checkout upcoming"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
