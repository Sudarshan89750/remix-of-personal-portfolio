"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { searchApi } from "@/lib/api";
import { fullName, type PublicProfile } from "@/lib/types";
import type { Job } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";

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
    <div style={{ minHeight: "100vh" }}>
      <div style={{ padding: "56px 48px 120px" }}>
        <div className="micro">Search</div>
        <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3.5rem)", marginTop: "10px" }}>Find people & work</h1>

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

        {!q.trim() && <p style={{ marginTop: "32px", color: "var(--color-soft)" }}>Enter a query to search talent and jobs.</p>}
        {error && <p style={{ marginTop: "20px", color: "var(--color-destructive)" }}>{error}</p>}
        {loading && (
          <div style={{ marginTop: "32px" }}>
            <Spinner />
          </div>
        )}

        {!loading && q.trim() && (
          <>
            <section style={{ marginTop: "48px" }}>
              <h2 className="meta">Talent</h2>
              <ul style={{ listStyle: "none", padding: 0, marginTop: "16px" }}>
                {freelancers.map((p) => (
                  <li key={p.id} style={{ borderTop: "1px solid var(--color-line)" }}>
                    <Link href={`/talent/${p.id}`} className="work-item" style={{ display: "block", padding: "16px 0" }}>
                      {fullName(p)}
                    </Link>
                  </li>
                ))}
                {freelancers.length === 0 && <p style={{ color: "var(--color-soft)", fontSize: "14px" }}>No talent matches.</p>}
              </ul>
            </section>
            <section style={{ marginTop: "40px" }}>
              <h2 className="meta">Jobs</h2>
              <ul style={{ listStyle: "none", padding: 0, marginTop: "16px" }}>
                {jobs.map((j) => (
                  <li key={j._id} style={{ borderTop: "1px solid var(--color-line)" }}>
                    <Link href={`/work/${j._id}`} className="work-item" style={{ display: "block", padding: "16px 0" }}>
                      {j.title}
                    </Link>
                  </li>
                ))}
                {jobs.length === 0 && <p style={{ color: "var(--color-soft)", fontSize: "14px" }}>No job matches.</p>}
              </ul>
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
