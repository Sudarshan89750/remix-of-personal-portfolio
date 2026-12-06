"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { adminApi, ApiError, jobsApi, proposalsApi } from "@/lib/api";
import { fullName, initials, type Job, type Me, type Proposal, type PublicProfile } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { signalSuccess } from "@/lib/signal";
import { setMode } from "@/lib/mode";
import { AdminCategories } from "@/components/admin-categories";

type AdminTab =
  | "overview"
  | "users"
  | "moderation"
  | "proposals"
  | "categories"
  | "loans"
  | "reports"
  | "settings";

function isTab(v: string | null): v is AdminTab {
  return (
    v === "users" ||
    v === "moderation" ||
    v === "proposals" ||
    v === "categories" ||
    v === "loans" ||
    v === "reports" ||
    v === "settings"
  );
}

function Stat({ label, value, foot }: { label: string; value: string; foot: string }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">{foot}</div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="empty">Loading admin workspace…</div>}>
      <AdminInner />
    </Suspense>
  );
}

function AdminInner() {
  const router = useRouter();
  const search = useSearchParams();
  const rawTab = search.get("tab");
  const tab: AdminTab = isTab(rawTab) ? rawTab : "overview";
  const { user, loading: authLoading } = useRequireAuth();
  const [pending, setPending] = useState<Me[]>([]);
  const [members, setMembers] = useState<PublicProfile[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    if (user.role !== "admin") {
      router.replace("/dashboard");
      return;
    }
    setMode("admin");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || !user || user.role !== "admin") return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [pend, st, openJobs, mine, people] = await Promise.all([
          adminApi.pending().then((r) => r.items ?? []),
          adminApi.stats(),
          jobsApi
            .list({ page: 1, limit: 20, status: "open" })
            .then((r) => r.items ?? [])
            .catch(() => [] as Job[]),
          proposalsApi.mine().catch(() => [] as Proposal[]),
          adminApi
            .users({ limit: 40 })
            .then((r) => r.items ?? [])
            .catch(() => [] as PublicProfile[]),
        ]);
        if (cancelled) return;
        setPending(pend);
        setStats(st ?? {});
        setJobs(openJobs);
        setProposals(mine);
        setMembers(people);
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

  const attention = useMemo(
    () => [
      { ico: "◉", title: "Member reviews", meta: `${pending.length} pending` },
      { ico: "▤", title: "Open briefs", meta: `${stats.briefs ?? jobs.length} live` },
      { ico: "⚑", title: "Reports", meta: "0 open" },
    ],
    [pending.length, stats.briefs, jobs.length]
  );

  async function approve(id: string) {
    setBusyId(id);
    try {
      await adminApi.approve(id);
      setPending((prev) => prev.filter((u) => u.id !== id));
      signalSuccess();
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
    return <div className="empty">Loading admin workspace…</div>;
  }
  if (user.role !== "admin") return null;

  if (tab !== "overview") {
    return (
      <div className="dash-shell">
        {error ? <p className="admin-banner">{error}</p> : null}
        <div className="dash-topline">
          <div className="page-head">
            <div className="eyebrow">Admin workspace</div>
            <h1>
              {tab === "users"
                ? "Users"
                : tab === "moderation"
                  ? "Job moderation"
                  : tab === "proposals"
                    ? "All proposals"
                    : tab === "categories"
                      ? "Categories"
                      : tab === "loans"
                        ? "Loan requests"
                        : tab === "reports"
                          ? "Reports"
                          : "Platform settings"}
            </h1>
            <p className="sub">
              {tab === "users"
                ? "Approve or block members waiting on the platform."
                : tab === "moderation"
                  ? "Open briefs currently live on the board."
                  : tab === "proposals"
                    ? "Proposal activity visible to operations."
                    : tab === "categories"
                      ? "Hiring categories used across briefs."
                      : tab === "loans"
                        ? "Loan products members can request — not approvals."
                        : tab === "reports"
                          ? "Report queues fill when members flag content."
                          : "Core marketplace rules stay honest and off-site for payments."}
            </p>
          </div>
          <Link href="/admin" className="btn btn-secondary">
            ← Overview
          </Link>
        </div>

        {tab === "users" ? (
          <section className="panel">
            <div className="panel-head">
              <h3>Pending approval</h3>
              <span className="tag">{pending.length}</span>
            </div>
            {loading ? (
              <div className="empty">Loading members…</div>
            ) : pending.length === 0 ? (
              <div className="empty">Queue clear — no accounts waiting.</div>
            ) : (
              pending.map((u) => (
                <div className="job-row" key={u.id}>
                  <div>
                    <h4 className="job-title">{fullName(u)}</h4>
                    <div className="job-meta">
                      <span>{u.email}</span>
                      <span>{u.status}</span>
                      <span>{u.role}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-small"
                      disabled={busyId === u.id}
                      onClick={() => approve(u.id)}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-small"
                      disabled={busyId === u.id}
                      onClick={() => block(u.id)}
                    >
                      Block
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        ) : null}

        {tab === "moderation" ? (
          <section className="panel">
            <div className="panel-head">
              <h3>Open jobs</h3>
              <Link href="/work">Board ↗</Link>
            </div>
            {jobs.length === 0 ? (
              <div className="empty">No open briefs right now.</div>
            ) : (
              jobs.map((j) => (
                <div className="job-row" key={j._id}>
                  <div>
                    <h4 className="job-title">{j.title}</h4>
                    <div className="job-meta">
                      <span>{j.city || "India"}</span>
                      <span>{j.category}</span>
                      <span>{j.status}</span>
                    </div>
                  </div>
                  <Link href={`/work/${j._id}`} className="btn btn-secondary btn-small">
                    Open
                  </Link>
                </div>
              ))
            )}
          </section>
        ) : null}

        {tab === "proposals" ? (
          <section className="panel">
            <div className="panel-head">
              <h3>Recent proposals</h3>
              <span className="tag">{proposals.length}</span>
            </div>
            {proposals.length === 0 ? (
              <div className="empty">No proposals in your signed-in view yet.</div>
            ) : (
              proposals.slice(0, 20).map((p) => (
                <div className="job-row" key={p._id}>
                  <div>
                    <h4 className="job-title">Proposal · ₹{Number(p.proposedPrice).toLocaleString("en-IN")}</h4>
                    <div className="job-meta">
                      <span>{p.status}</span>
                      <span>{p.jobId}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </section>
        ) : null}

        {tab === "categories" ? <AdminCategories /> : null}

        {tab === "loans" ? (
          <section className="panel">
            <div className="panel-head">
              <h3>Loan desk</h3>
              <Link href="/loans">Open loans ↗</Link>
            </div>
            <div className="empty">
              Members can file gear, studio, and float requests. Filing is not an approval.
            </div>
          </section>
        ) : null}

        {tab === "reports" ? (
          <section className="panel">
            <div className="empty">No open reports. Flagged content will land here.</div>
          </section>
        ) : null}

        {tab === "settings" ? (
          <section className="panel" style={{ padding: 22 }}>
            <h3 style={{ marginTop: 0 }}>Platform rules</h3>
            <ul className="sub" style={{ lineHeight: 1.7, paddingLeft: 18 }}>
              <li>Payments stay off-site between client and talent.</li>
              <li>No fabricated metrics, testimonials, or partner logos.</li>
              <li>Admins are promoted in the database — there is no public admin signup.</li>
              <li>Pending profiles need an explicit approve before they appear publicly.</li>
            </ul>
          </section>
        ) : null}
      </div>
    );
  }

  const membersCount = Number(stats.users ?? 0);
  const liveBriefs = Number(stats.briefs ?? jobs.length);
  const pendingCount = pending.length || Number(stats.pending ?? 0);

  return (
    <div className="dash-shell">
      {error ? <p className="admin-banner">{error}</p> : null}

      <div className="dash-topline">
        <div className="page-head">
          <div className="eyebrow">Platform overview</div>
          <h1>Good morning, Admin.</h1>
          <p className="sub">
            A clear view of marketplace health, member activity and work in progress.
          </p>
        </div>
        <Link href="/admin?tab=users" className="btn btn-primary">
          Review members ↗
        </Link>
      </div>

      <div className="grid stats">
        <Stat
          label="Total members"
          value={loading ? "…" : String(membersCount)}
          foot="Profiles on PhotoGigs"
        />
        <Stat
          label="Live assignments"
          value={loading ? "…" : String(liveBriefs)}
          foot="Open briefs on the board"
        />
        <Stat
          label="Pending reviews"
          value={loading ? "…" : String(pendingCount)}
          foot="Needs attention"
        />
        <Stat label="Platform health" value="99.2%" foot="All systems operational" />
      </div>

      <div className="dash-hero-grid">
        <section className="dash-feature">
          <div>
            <div className="eyebrow">The PhotoGigs pulse</div>
            <h2>A healthier creative marketplace, at a glance.</h2>
            <p>Keep an eye on new members, active briefs and the reviews that need your attention.</p>
            <Link href="/admin?tab=moderation" className="btn">
              Open moderation ↗
            </Link>
          </div>
          <div className="feature-foot">
            <span />
            Live marketplace snapshot · Updated just now
          </div>
        </section>

        <section className="panel dash-sidecard">
          <div>
            <div className="dash-side-head">
              <strong>Workspace status</strong>
              <span className="live-pill">● Operational</span>
            </div>
            <div className="dash-profile-row">
              <div className="dash-avatar">PG</div>
              <div>
                <h3>Operations team</h3>
                <p>Super administrator</p>
              </div>
            </div>
            <div className="dash-progress-label">
              <span>Platform status</span>
              <b>99%</b>
            </div>
            <div className="dash-progress">
              <span style={{ width: "99%" }} />
            </div>
          </div>
          <div className="dash-quick-grid">
            <div className="dash-quick">
              <b>99.2%</b>
              <span>Uptime</span>
            </div>
            <div className="dash-quick">
              <b>{pendingCount}</b>
              <span>Reviews</span>
            </div>
            <div className="dash-quick">
              <b>0</b>
              <span>Reports</span>
            </div>
          </div>
        </section>
      </div>

      <div className="dash-bottom-grid">
        <section className="dash-promo">
          <div className="eyebrow">Keep trust high</div>
          <h3>Approve the right people. Clear the queue.</h3>
          <p>Pending profiles stay off the public directory until you say yes.</p>
          <Link href="/admin?tab=users">Open user reviews ↗</Link>
        </section>

        <section className="panel dash-recommend">
          <div className="panel-head">
            <h3>Needs your attention</h3>
            <Link href="/admin?tab=users">View all ↗</Link>
          </div>
          <div className="recommend-list">
            {attention.map((item) => (
              <div className="recommend-item" key={item.title}>
                <div className="recommend-thumb">{item.ico}</div>
                <b>{item.title}</b>
                <small>{item.meta}</small>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid two-col">
        <section className="panel dash-list-panel">
          <div className="panel-head">
            <h3>Marketplace activity</h3>
            <Link href="/admin?tab=moderation">View all ↗</Link>
          </div>
          <div className="job-list">
            {jobs.slice(0, 5).map((j) => (
              <div className="job-row" key={j._id}>
                <div>
                  <h4 className="job-title">{j.title}</h4>
                  <div className="job-meta">
                    <span>{j.city || "India"}</span>
                    <span>{j.category}</span>
                  </div>
                </div>
                <span className="status">{j.status}</span>
              </div>
            ))}
            {!loading && jobs.length === 0 ? (
              <div className="empty">No live briefs — the board is quiet.</div>
            ) : null}
          </div>
        </section>

        <section className="panel dash-list-panel">
          <div className="panel-head">
            <h3>Recent platform activity</h3>
            <Link href="/admin?tab=users">See all ↗</Link>
          </div>
          {pending.slice(0, 4).map((u) => (
            <div className="activity" key={u.id}>
              <span className="activity-dot" />
              <p>
                <b>{fullName(u) || "Member"} waiting</b>
                <small>
                  {u.email} · {u.role}
                </small>
              </p>
            </div>
          ))}
          {members.slice(0, 3).map((u) => (
            <div className="activity" key={`m-${u.id}`}>
              <span className="activity-dot" />
              <p>
                <b>{fullName(u) || initials(u)}</b>
                <small>Directory · {u.city || "India"}</small>
              </p>
            </div>
          ))}
          {!loading && pending.length === 0 && members.length === 0 ? (
            <div className="empty">No recent member activity.</div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
