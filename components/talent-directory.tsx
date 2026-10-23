"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { usersApi, searchApi } from "@/lib/api";
import { fullName, initials, type PublicProfile } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";

export function TalentDirectory() {
  const { user, loading: authLoading } = useRequireAuth();
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (q: string) => {
    setLoading(true);
    setError("");
    try {
      const trimmed = q.trim();
      if (trimmed) {
        const found = await searchApi.freelancers(trimmed);
        setPeople(found);
      } else {
        const dir = await usersApi.directory({ limit: 48 });
        setPeople(dir.items);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load directory.");
      setPeople([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    const t = window.setTimeout(() => load(query), query.trim() ? 280 : 0);
    return () => window.clearTimeout(t);
  }, [authLoading, query, load]);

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
        <div className="micro">Directory</div>
        <h1 style={{ fontSize: "clamp(2.2rem, 4vw, 3.5rem)", marginTop: "10px" }}>Talent</h1>
        <p style={{ marginTop: "12px", color: "var(--color-soft)", maxWidth: "40ch" }}>
          People who work outside the usual nine-to-five frame. This list is for signed-in members.
        </p>

        <div style={{ marginTop: "32px", position: "relative", maxWidth: "420px" }}>
          <MagnifyingGlass size={18} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--color-soft)" }} />
          <input
            className="input-field"
            style={{ width: "100%", paddingLeft: "44px" }}
            placeholder="Search by name or skill…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search talent by name or skill"
          />
        </div>

        {error && <p style={{ marginTop: "20px", color: "var(--color-destructive)" }}>{error}</p>}

        {loading ? (
          <div style={{ marginTop: "48px", display: "flex", justifyContent: "center" }}>
            <Spinner />
          </div>
        ) : (
          <ul style={{ marginTop: "40px", listStyle: "none", padding: 0 }}>
            {people.map((p) => {
              const id = p.id;
              const loc = [p.city, p.state, p.country].filter(Boolean).join(", ");
              return (
                <li key={id} style={{ borderTop: "1px solid var(--color-line)" }}>
                  <Link href={`/talent/${id}`} className="work-item" style={{ display: "flex", gap: "20px", alignItems: "center", padding: "20px 0", textDecoration: "none" }}>
                    <div
                      style={{
                        width: "52px",
                        height: "52px",
                        borderRadius: "2px",
                        border: "1px solid var(--color-line)",
                        background: "var(--color-paper2)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        overflow: "hidden",
                      }}
                    >
                      {p.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.avatar_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        initials(p)
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="meta">{p.skills?.[0] ?? "Talent"}</div>
                      <h2 style={{ fontSize: "1.5rem", marginTop: "4px" }}>{fullName(p)}</h2>
                      <p className="micro" style={{ marginTop: "6px" }}>
                        {loc || "Location open"}
                        {p.hourly_rate != null
                          ? ` · from ₹${Number(p.hourly_rate).toLocaleString("en-IN")}/hr`
                          : ""}
                      </p>
                    </div>
                    <span className="work-arrow" aria-hidden>
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
            {people.length === 0 && (
              <p style={{ marginTop: "32px", color: "var(--color-soft)" }}>
                {query.trim() ? "No one matches that search." : "No profiles yet."}
              </p>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
