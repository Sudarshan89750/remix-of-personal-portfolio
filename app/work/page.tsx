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
import { categoryFilterNames, subcategoriesFor } from "@/lib/categories";
import { useCategories } from "@/lib/use-categories";
import { getMode } from "@/lib/mode";

type Tab = "open" | "posted" | "assigned" | "proposals" | "invites";

const TABS: { id: Tab; label: string }[] = [
  { id: "open", label: "Find work" },
  { id: "posted", label: "Hiring" },
  { id: "proposals", label: "My proposals" },
  { id: "assigned", label: "Assigned" },
  { id: "invites", label: "Invites" },
];

function isTab(v: string | null): v is Tab {
  return v === "open" || v === "posted" || v === "assigned" || v === "proposals" || v === "invites";
}

function money(n: number) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

function defaultTab(): Tab {
  return getMode() === "business" ? "posted" : "open";
}

function WorkBoard() {
  const { user, loading: authLoading } = useRequireAuth();
  const { tree } = useCategories();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initial = searchParams.get("tab");
  const [tab, setTab] = useState<Tab>(isTab(initial) ? initial : defaultTab());
  const [jobs, setJobs] = useState<Job[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [subcategory, setSubcategory] = useState("All");
  const [status, setStatus] = useState("open");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const categoryOptions = categoryFilterNames(tree);
  const subcategoryOptions =
    category === "All" ? [] : ["All", ...subcategoriesFor(tree, category)];

  useEffect(() => {
    const t = searchParams.get("tab");
    if (isTab(t) && t !== tab) setTab(t);
  }, [searchParams, tab]);

  function selectTab(next: Tab) {
    setTab(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === defaultTab()) params.delete("tab");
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
            subcategory:
              category !== "All" && subcategory !== "All" ? subcategory : undefined,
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
  }, [authLoading, user, tab, category, subcategory, status, search]);

  if (authLoading || !user) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="work-shell">
      <div className="dash-topline">
        <div className="page-head">
          <div className="eyebrow">Work board</div>
          <h1>Work</h1>
          <p className="sub">
            Browse open briefs, manage what you posted, and track proposals in one place.
          </p>
        </div>
        <Link href="/work/new" className="btn btn-primary">
          ＋ Post a new brief
        </Link>
      </div>

      <div className="work-tabs" role="tablist" aria-label="Work">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`work-tab${tab === id ? " on" : ""}`}
            onClick={() => selectTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "open" ? (
        <div className="work-filters">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(draft.trim());
            }}
            style={{ display: "flex", gap: 8, flex: "1 1 240px", maxWidth: 380 }}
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
            <button type="submit" className="btn btn-secondary btn-small">
              Search
            </button>
          </form>
          <select
            className="input-field"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ maxWidth: 160 }}
            aria-label="Filter by status"
          >
            <option value="open">Open</option>
            <option value="">Any status</option>
            <option value="assigned">Assigned</option>
            <option value="closed">Closed</option>
          </select>
          <select
            className="input-field"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setSubcategory("All");
            }}
            style={{ maxWidth: 200 }}
            aria-label="Filter by category"
          >
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {subcategoryOptions.length > 1 ? (
            <select
              className="input-field"
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              style={{ maxWidth: 200 }}
              aria-label="Filter by subcategory"
            >
              {subcategoryOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      ) : null}

      {error ? <p className="admin-banner">{error}</p> : null}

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
          <div className="work-list">
            {proposals.map((p) => (
              <Link key={p._id} href={`/work/${p.jobId}`} className="job-row">
                <div>
                  <h4 className="job-title">
                    {p.jobTitle || "Job"} · {money(p.proposedPrice)}
                  </h4>
                  <div className="job-meta">
                    <span>{p.jobCity || "India"}</span>
                    <span>
                      {p.coverLetter.slice(0, 60)}
                      {p.coverLetter.length > 60 ? "…" : ""}
                    </span>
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
        <div className="work-list">
          {jobs.map((job) => (
            <Link key={job._id} href={`/work/${job._id}`} className="job-row">
              <div>
                <h4 className="job-title">{job.title}</h4>
                <div className="job-meta">
                  <span>{job.category}</span>
                  {job.subcategory ? <span>{job.subcategory}</span> : null}
                  {job.city ? <span>{job.city}</span> : null}
                </div>
              </div>
              <div className="job-price">{money(job.budget)}</div>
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
