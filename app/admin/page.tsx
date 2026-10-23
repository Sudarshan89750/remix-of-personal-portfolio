"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { adminApi, ApiError } from "@/lib/api";
import { fullName, type Me } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";
import type { AdminTabId } from "@/components/admin-shell";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="admin-page">
          <Spinner />
        </div>
      }
    >
      <AdminInner />
    </Suspense>
  );
}

function AdminInner() {
  const router = useRouter();
  const search = useSearchParams();
  const tab = ((search.get("tab") as AdminTabId | null) ?? "network") as AdminTabId;
  const { user, loading: authLoading } = useRequireAuth();
  const [pending, setPending] = useState<Me[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({
    talent: 0,
    briefs: 0,
    bookings: 0,
    gmv: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (user && user.role !== "admin") router.replace("/dashboard");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || !user || user.role !== "admin") return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [pend, st] = await Promise.all([
          adminApi.pending().then((r) => r.items),
          adminApi.stats(),
        ]);
        if (!cancelled) {
          setPending(pend);
          const raw = st ?? {};
          setStats({
            talent: Number(raw.users ?? raw.talent ?? 0),
            briefs: Number(raw.briefs ?? raw.jobs ?? 0),
            bookings: Number(raw.bookings ?? 0),
            gmv: Number(raw.revenue ?? raw.gmv ?? 0),
          });
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Admin load failed.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  const metrics = useMemo(
    () => [
      { label: "Active talent", value: stats.talent.toLocaleString("en-IN") },
      { label: "Open briefs", value: String(stats.briefs) },
      { label: "Bookings today", value: String(stats.bookings) },
      { label: "Monthly GMV", value: `₹${(stats.gmv / 100000).toFixed(1)}L` },
    ],
    [stats]
  );

  async function approve(id: string) {
    setBusyId(id);
    try {
      await adminApi.approve(id);
      setPending((prev) => prev.filter((u) => u.id !== id));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Approve failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function block(id: string) {
    setBusyId(id);
    try {
      await adminApi.block(id);
      setPending((prev) => prev.filter((u) => u.id !== id));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Block failed.");
    } finally {
      setBusyId(null);
    }
  }

  if (authLoading || !user) {
    return (
      <div className="admin-page">
        <Spinner />
      </div>
    );
  }
  if (user.role !== "admin") return null;

  const titles: Record<AdminTabId, string> = {
    network: "Network.",
    talent: "Talent.",
    business: "Business.",
    bookings: "Bookings.",
    payments: "Payments.",
    trust: "Trust.",
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <div className="micro">PhotoGigs / Operations</div>
          <h1>{titles[tab] ?? "Network."}</h1>
          <p className="muted" style={{ marginTop: 8, maxWidth: 420 }}>
            You signed in with the normal login. There is no admin signup. More admins are added in the database.
          </p>
        </div>
        <span className="micro">{loading ? "Syncing…" : "Live"}</span>
      </div>

      {error ? <p className="admin-error">{error}</p> : null}

      {tab === "network" ? (
        <>
          <div className="admin-metrics">
            {metrics.map((m) => (
              <div key={m.label} className="admin-metric">
                <small>{m.label}</small>
                <strong>{m.value}</strong>
              </div>
            ))}
          </div>

          <div className="admin-panel" style={{ marginTop: 22 }}>
            <div className="admin-panel-head">
              <span>Pending approval</span>
              <span>{pending.length}</span>
            </div>
            {loading ? (
              <div style={{ padding: 20 }}>
                <Spinner />
              </div>
            ) : pending.length === 0 ? (
              <p className="admin-empty">Queue clear — no pending users.</p>
            ) : (
              pending.map((u) => (
                <div key={u.id} className="admin-row pending">
                  <div>
                    <span className="name">{fullName(u)}</span>
                    <div className="muted" style={{ marginTop: 4 }}>
                      {u.email} · {u.status}
                    </div>
                  </div>
                  <div className="admin-actions">
                    <button type="button" disabled={busyId === u.id} onClick={() => approve(u.id)}>
                      Approve
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      disabled={busyId === u.id}
                      onClick={() => block(u.id)}
                    >
                      Block
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : null}

      {tab === "talent" || tab === "business" || tab === "bookings" || tab === "payments" || tab === "trust" ? (
        <div className="admin-panel">
          <p className="admin-empty">
            No {tab} records yet. This view will fill from the database as data lands.
          </p>
        </div>
      ) : null}
    </div>
  );
}
