"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { jobsApi, proposalsApi } from "@/lib/api";
import type { Job, Proposal } from "@/lib/types";
import { Count, EmptyPlate, LedgerSkeleton, Ticket } from "@/components/ledger";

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
  const [boardReady, setBoardReady] = useState(false);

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
      setBoardReady(true);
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

  const pendingProposals = proposals.filter((p) => p.status === "pending").length;
  const isBusiness = user.role === "business";
  const figures = isBusiness
    ? [
        { label: "Jobs posted", value: posted.length, lead: true },
        { label: "Open on the board", value: openJobs.length },
        { label: "Assigned", value: assigned.length },
        { label: "Proposals out", value: pendingProposals },
      ]
    : [
        { label: "Open jobs", value: openJobs.length, lead: true },
        { label: "My posts", value: posted.length },
        { label: "Assigned", value: assigned.length },
        { label: "Proposals out", value: pendingProposals },
      ];

  return (
    <div className={`app-page dash${ready ? " dash-ready" : ""}`}>
      <div className="dash-head dash-reveal" style={{ ["--d" as string]: "0ms" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 20 }}>
          <Link
            href="/profile"
            aria-label="Edit your profile"
            style={{
              width: 72,
              height: 72,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              border: "1px solid var(--color-line)",
              background: "var(--color-paper2)",
              overflow: "hidden",
              fontFamily: "var(--font-serif)",
              fontSize: 24,
            }}
          >
            {user.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatar_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span>{`${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase() || "PG"}</span>
            )}
          </Link>
          <div>
            <div className="micro">{isBusiness ? "Business" : user.role === "admin" ? "Admin" : "Talent"}</div>
            <h1 className="dash-title">Overview</h1>
            <p className="dash-greet">
              {`${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || "Your account"}
              {user.city ? ` · ${user.city}` : ""}
            </p>
            {user.bio ? (
              <p style={{ marginTop: 12, maxWidth: "52ch", fontSize: 15, lineHeight: 1.6, color: "var(--color-soft)" }}>{user.bio}</p>
            ) : (
              <Link href="/profile" className="meta" style={{ display: "inline-block", marginTop: 12, borderBottom: "1px solid var(--color-line)" }}>
                Add a photo and a short bio
              </Link>
            )}
          </div>
        </div>
        <div className="dash-head-actions">
          {user.role === "admin" ? (
            <Link href="/admin" className="dash-chip">
              Admin
            </Link>
          ) : null}
          <Link href="/work/new" className="btn-join">
            Post work
          </Link>
        </div>
      </div>

      <div className="figure-row dash-reveal" style={{ ["--d" as string]: "70ms" }}>
        {figures.map((figure) => (
          <div key={figure.label} className={`figure${figure.lead ? " figure-lead" : ""}`}>
            <strong>
              <Count value={figure.value} />
            </strong>
            <span>{figure.label}</span>
          </div>
        ))}
      </div>

      <div className="dash-mid dash-reveal" style={{ ["--d" as string]: "120ms" }}>
          <section className="dash-list">
            <div className="dash-panel-head">
              <span className="micro">Open work</span>
              <Link href="/work" className="micro">
                View all
              </Link>
            </div>
            {!boardReady ? (
              <LedgerSkeleton rows={3} framed={false} />
            ) : openJobs.length === 0 ? (
              <EmptyPlate
                title={posted.length || assigned.length || proposals.length ? "No open jobs right now." : "The board is empty."}
                detail={
                  posted.length || assigned.length || proposals.length
                    ? "Open work will show here when a brief is live."
                    : "Post a city, a date, and a budget. A photographer sends a price."
                }
                href={posted.length || assigned.length || proposals.length ? "/work" : "/work/new"}
                action={posted.length || assigned.length || proposals.length ? "See your work" : "Post the first job"}
              />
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
                  <Ticket status={job.status} />
                </Link>
              ))
            )}
          </section>

          <aside className="dash-setup">
            <div className="dash-setup-hero">
              <div className="micro">Next</div>
              <p>{isBusiness ? "Review what you posted." : "Find a brief and send a price."}</p>
              <Link href={isBusiness ? "/work?tab=posted" : "/work"} className="dash-chip">
                {isBusiness ? "Your posts" : "Open work"}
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
          </aside>
      </div>
    </div>
  );
}
