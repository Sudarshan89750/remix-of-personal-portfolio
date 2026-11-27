"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { jobsApi, proposalsApi, invitesApi } from "@/lib/api";
import { jobExpired } from "@/lib/supabase-data";
import type { Job, Proposal } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";
import { EmptyPlate, LedgerSkeleton, Ticket } from "@/components/ledger";
import { JOB_CATEGORY_FILTERS } from "@/lib/categories";

type Tab = "open" | "posted" | "assigned" | "proposals" | "invites";

const TABS: { id: Tab; label: string }[] = [
  { id: "open", label: "Browse" },
  { id: "posted", label: "My posts" },
  { id: "assigned", label: "Assigned to me" },
  { id: "proposals", label: "My proposals" },
  { id: "invites", label: "Invites" },
];

function isTab(v: string | null): v is Tab {
  return v === "open" || v === "posted" || v === "assigned" || v === "proposals" || v === "invites";
}

function money(n: number) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

function WorkBoard() {
  const { user, loading: authLoading } = useRequireAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initial = searchParams.get("tab");
  const [tab, setTab] = useState<Tab>(isTab(initial) ? initial : "open");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("open");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (isTab(t) && t !== tab) setTab(t);
  }, [searchParams, tab]);

  function selectTab(next: Tab) {
    setTab(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "open") params.delete("tab");
    else params.set("tab", next);
    const q = params.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        if (tab === "proposals") {
          const mine = await proposalsApi.mine();
          if (!cancelled) {
            setProposals(mine);
            setJobs([]);
          }
        } else if (tab === "posted") {
          const data = await jobsApi.myPosted();
          if (!cancelled) {
            setJobs(data.items ?? []);
            setProposals([]);
          }
        } else if (tab === "assigned") {
          const data = await jobsApi.myAssigned();
          if (!cancelled) {
            setJobs(data.items ?? []);
            setProposals([]);
          }
        } else if (tab === "invites") {
          const data = await invitesApi.mine();
          if (!cancelled) {
            setJobs(data);
            setProposals([]);
          }
        } else {
          const data = await jobsApi.list({
            page: 1,
            limit: 50,
            status: status || undefined,
            category: category === "All" ? undefined : category,
            q: search || undefined,
          });
          if (!cancelled) {
            setJobs(data.items ?? []);
            setProposals([]);
          }
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load work.");
          setJobs([]);
          setProposals([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, tab, category, status, search]);

  if (authLoading || !user) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="app-page">
      <div className="dash-head">
        <div>
          <div className="micro">Work board</div>
          <h1 className="dash-title">Work</h1>
        </div>
        <Link href="/work/new" className="btn-join">
          Post work
        </Link>
      </div>

      <div className="ledger-tabs" role="tablist" aria-label="Work">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`ledger-tab${tab === id ? " on" : ""}`}
            onClick={() => selectTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "open" ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(draft.trim());
            }}
            style={{ display: "flex", gap: 8, flex: "1 1 240px", maxWidth: 360 }}
          >
            <input
              className="input-field"
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search by title or city"
              aria-label="Search work"
              maxLength={80}
            />
            <button type="submit" className="btn-dark">
              Search
            </button>
          </form>
          <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value)} style={{ maxWidth: 160 }} aria-label="Filter by status">
            <option value="open">Open</option>
            <option value="">Any status</option>
            <option value="assigned">Assigned</option>
            <option value="closed">Closed</option>
          </select>
          <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)} style={{ maxWidth: 200 }} aria-label="Filter by category">
            {JOB_CATEGORY_FILTERS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {error ? <p style={{ marginBottom: 16, color: "var(--color-destructive)" }}>{error}</p> : null}

      {loading ? (
        <LedgerSkeleton />
      ) : tab === "proposals" ? (
        proposals.length === 0 ? (
          <EmptyPlate
            title="No proposals yet."
            detail="Browse open work and send a price."
            href="/work"
            action="Browse open work"
          />
        ) : (
          <div className="dash-board">
            {proposals.map((p) => (
              <Link key={p._id} href={`/work/${p.jobId}`} className="dash-list-row">
                <div>
                  <div className="name">Proposal · {money(p.proposedPrice)}</div>
                  <div className="micro" style={{ marginTop: 4 }}>
                    {p.coverLetter.slice(0, 80)}
                    {p.coverLetter.length > 80 ? "…" : ""}
                  </div>
                </div>
                <Ticket status={p.status} />
              </Link>
            ))}
          </div>
        )
      ) : jobs.length === 0 ? (
        <EmptyPlate
          title={
            tab === "posted"
              ? "No jobs posted yet."
              : tab === "assigned"
                ? "Nothing assigned yet."
                : tab === "invites"
                  ? "No invites yet."
                  : "No jobs match."
          }
          detail={
            tab === "posted"
              ? "Write the city, the date, and the budget."
              : tab === "assigned"
                ? "Accepted work will land here."
                : tab === "invites"
                  ? "A business can invite you from your profile."
                  : "Try another category, or post the brief yourself."
          }
          href={tab === "assigned" || tab === "invites" ? "/work" : "/work/new"}
          action={tab === "assigned" || tab === "invites" ? "Browse open work" : "Post work"}
        />
      ) : (
        <div className="dash-board">
          {jobs.map((job) => (
            <Link key={job._id} href={`/work/${job._id}`} className="dash-list-row">
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                {job.imageUrls?.[0] ? (
                  <img
                    src={job.imageUrls[0]}
                    alt=""
                    style={{ width: 56, height: 72, objectFit: "contain", background: "var(--color-paper2)" }}
                  />
                ) : null}
                <div>
                <div className="name">{job.title}</div>
                <div className="micro" style={{ marginTop: 4 }}>
                  {job.category}
                  {job.city ? ` · ${job.city}` : ""}
                </div>
                </div>
              </div>
              <div className="amt">{money(job.budget)}</div>
              <Ticket status={jobExpired(job) ? "expired" : job.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function WorkPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Spinner />
        </div>
      }
    >
      <WorkBoard />
    </Suspense>
  );
}
