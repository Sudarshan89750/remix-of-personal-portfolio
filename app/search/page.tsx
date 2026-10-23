"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { searchApi } from "@/lib/api";
import { fullName, type PublicProfile } from "@/lib/types";
import type { Job } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";
import { EmptyPlate, LedgerSkeleton } from "@/components/ledger";

function SearchInner() {
  const { user, loading: authLoading } = useRequireAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(q);
  const [freelancers, setFreelancers] = useState<PublicProfile[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setQuery(q);
  }, [q]);

  useEffect(() => {
    if (authLoading || !user || !q.trim()) {
      setFreelancers([]);
      setJobs([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [people, jobHits] = await Promise.all([searchApi.freelancers(q.trim()), searchApi.jobs(q.trim())]);
        if (!cancelled) {
          setFreelancers(people);
          setJobs(jobHits);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Search failed.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [q, authLoading, user]);

  if (authLoading || !user) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="app-page">
      <div>
        <div className="micro">Search</div>
        <h1 className="dash-title">Find people and work</h1>

        <form
          action="/search"
          method="get"
          style={{ marginTop: "28px", display: "flex", gap: "12px", maxWidth: "520px" }}
          onSubmit={(e) => {
            e.preventDefault();
            const params = new URLSearchParams();
            if (query.trim()) params.set("q", query.trim());
            router.push(`/search?${params.toString()}`);
          }}
        >
          <input className="input-field" style={{ flex: 1 }} name="q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" />
          <button type="submit" className="btn-join">
            Go
          </button>
        </form>

        {!q.trim() ? <EmptyPlate title="Search the board." detail="A name, a city, or a job title." /> : null}
        {error ? <p style={{ marginTop: 20, color: "var(--color-destructive)" }}>{error}</p> : null}
        {loading ? <LedgerSkeleton rows={3} /> : null}

        {!loading && q.trim() && (
          <>
            <section style={{ marginTop: "48px" }}>
              <h2 className="meta">Talent</h2>
              {freelancers.length === 0 ? (
                <EmptyPlate title="No talent matches." detail="Try a city or a first name." />
              ) : (
                <div className="dash-board">
                  {freelancers.map((p) => (
                    <Link key={p.id} href={`/talent/${p.id}`} className="dash-list-row">
                      <div className="name">{fullName(p)}</div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
            <section style={{ marginTop: "40px" }}>
              <h2 className="meta">Jobs</h2>
              {jobs.length === 0 ? (
                <EmptyPlate title="No job matches." detail="Try a category or a city." />
              ) : (
                <div className="dash-board">
                  {jobs.map((j) => (
                    <Link key={j._id} href={`/work/${j._id}`} className="dash-list-row">
                      <div className="name">{j.title}</div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Spinner />
        </div>
      }
    >
      <SearchInner />
    </Suspense>
  );
}
