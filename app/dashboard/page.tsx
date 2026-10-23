"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { jobsApi, proposalsApi } from "@/lib/api";
import type { Job, Proposal } from "@/lib/types";

type SetupItem = {
  label: string;
  href: string;
  status: string;
  done?: boolean;
};

function money(n: number) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [openJobs, setOpenJobs] = useState<Job[]>([]);
  const [posted, setPosted] = useState<Job[]>([]);
  const [assigned, setAssigned] = useState<Job[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/dashboard");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      jobsApi.list({ page: 1, limit: 6, status: "open" }).then((r) => r.items ?? []).catch(() => []),
      jobsApi.myPosted().then((r) => r.items ?? []).catch(() => []),
      jobsApi.myAssigned().then((r) => r.items ?? []).catch(() => []),
      proposalsApi.mine().catch(() => []),
    ]).then(([open, myPosted, myAssigned, mine]) => {
      setOpenJobs(open);
      setPosted(myPosted);
      setAssigned(myAssigned);
      setProposals(mine);
    });
    const t = window.setTimeout(() => setReady(true), 40);
    return () => window.clearTimeout(t);
  }, [user]);

  const setup: SetupItem[] = useMemo(() => {
    const isBiz = user?.role === "business";
    if (isBiz) {
      return [
        { label: "Business profile", href: "/profile", status: user?.first_name ? "Ready" : "Complete", done: !!user?.first_name },
        { label: "Post a job", href: "/work/new", status: posted.length ? "Posted" : "Create", done: posted.length > 0 },
        { label: "Review proposals", href: "/work?tab=posted", status: "Open" },
        { label: "Find talent", href: "/talent", status: "Browse" },
      ];
    }
    return [
      { label: "Talent profile", href: "/profile", status: user?.bio ? "Ready" : "Complete", done: !!user?.bio },
      { label: "Find work", href: "/work", status: "Browse" },
      { label: "Send a proposal", href: "/work", status: proposals.length ? "Sent" : "Apply", done: proposals.length > 0 },
      { label: "Assigned jobs", href: "/work?tab=assigned", status: assigned.length ? String(assigned.length) : "None" },
    ];
  }, [user, posted.length, proposals.length, assigned.length]);

  if (loading || !user) {
    return (
      <div className="app-page">
        <p className="micro">Loading…</p>
      </div>
    );
  }

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const pendingProposals = proposals.filter((p) => p.status === "pending").length;
  const kpis = [
    { label: "Open jobs", value: openJobs.length },
    { label: "My posts", value: posted.length },
    { label: "Assigned to me", value: assigned.length },
    { label: "My proposals", value: pendingProposals },
  ];

  return (
    <div className={`app-page dash${ready ? " dash-ready" : ""}`}>
      <div className="dash-head dash-reveal" style={{ ["--d" as string]: "0ms" }}>
        <div>
          <div className="micro">{user.role === "business" ? "Business" : "Talent"} / Overview</div>
          <h1 className="dash-title">Overview</h1>
          <p className="dash-greet">
            {greet}, <em>{user.first_name || "friend"}</em>.
          </p>
        </div>
        <div className="dash-head-actions">
          <Link href="/work" className="dash-chip">
            Work board
          </Link>
          <Link href="/work/new" className="btn-join">
            Post work
          </Link>
        </div>
      </div>

      <div className="dash-board dash-reveal" style={{ ["--d" as string]: "70ms" }}>
        <div className="dash-kpis">
          {kpis.map((kpi, idx) => (
            <div key={kpi.label} className="dash-kpi" style={{ ["--d" as string]: `${90 + idx * 45}ms` }}>
              <div className="micro">{kpi.label}</div>
              <div className="dash-kpi-row">
                <strong>{kpi.value}</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="dash-mid">
          <section className="dash-list" style={{ gridColumn: "1 / -1" }}>
            <div className="dash-panel-head">
              <span className="micro">Open work</span>
              <Link href="/work" className="micro">
                View all
              </Link>
            </div>
            {openJobs.length === 0 ? (
              <p className="meta" style={{ padding: "20px 0" }}>
                {posted.length || assigned.length || proposals.length ? (
                  <>
                    No open jobs right now.{" "}
                    <Link href="/work" style={{ borderBottom: "1px solid currentColor" }}>
                      See your work
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    No open jobs yet.{" "}
                    <Link href="/work/new" style={{ borderBottom: "1px solid currentColor" }}>
                      Post the first one
                    </Link>
                    .
                  </>
                )}
              </p>
            ) : (
              openJobs.slice(0, 5).map((job) => (
                <Link key={job._id} href={`/work/${job._id}`} className="dash-list-row">
                  <div>
                    <div className="name">{job.title}</div>
                    <div className="micro">
                      {job.category}
                      {job.city ? ` · ${job.city}` : ""}
                    </div>
                  </div>
                  <div className="amt">{money(job.budget)}</div>
                  <div className="pct">{job.status}</div>
                </Link>
              ))
            )}
          </section>

          <aside className="dash-setup">
            <div className="dash-setup-hero">
              <div className="micro">Next step</div>
              <p>Keep jobs moving — post, apply, assign.</p>
              <Link href="/work/new" className="btn-join">
                Post a job
              </Link>
            </div>
            <div className="dash-setup-list">
              {setup.map((item) => (
                <div key={item.label} className="dash-setup-row">
                  <span>{item.label}</span>
                  <Link href={item.href} className={`dash-pill${item.done ? " done" : ""}`}>
                    {item.status}
                  </Link>
                </div>
              ))}
            </div>
            {user.role === "admin" ? (
              <Link href="/admin" className="dash-admin">
                Admin console →
              </Link>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
