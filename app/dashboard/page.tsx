"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { jobsApi, proposalsApi, usersApi } from "@/lib/api";
import { useHourMode } from "@/lib/use-hour-mode";
import { fullName, initials, type Job, type Proposal, type PublicProfile } from "@/lib/types";

function money(n: number) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function weekFromDates(items: { createdAt?: string }[]) {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const it of items) {
    if (!it.createdAt) continue;
    const d = new Date(it.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    counts[(d.getDay() + 6) % 7] += 1;
  }
  const max = Math.max(1, ...counts);
  const peak = Math.max(...counts);
  return WEEK.map((label, i) => ({
    label,
    value: counts[i] ?? 0,
    pct: counts[i] ? Math.max(14, Math.round(((counts[i] ?? 0) / max) * 100)) : 12,
    highlight: peak > 0 && counts[i] === peak,
  }));
}

function daySeries(items: { createdAt?: string }[]) {
  const vals = Array.from({ length: 7 }, () => 0);
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 6);
  for (const it of items) {
    if (!it.createdAt) continue;
    const d = new Date(it.createdAt);
    if (Number.isNaN(d.getTime()) || d < start) continue;
    const idx = Math.min(6, Math.floor((d.getTime() - start.getTime()) / 86400000));
    if (idx >= 0) vals[idx] += 1;
  }
  const max = Math.max(1, ...vals);
  const points = vals.map((v, i) => {
    const x = (i / 6) * 340;
    const y = 105 - (v / max) * 78 - 12;
    return { x, y };
  });
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
  const area = `${line} L340 105 L0 105Z`;
  return { vals, line, area, total: vals.reduce((a, b) => a + b, 0) };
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

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [openJobs, setOpenJobs] = useState<Job[]>([]);
  const [posted, setPosted] = useState<Job[]>([]);
  const [assigned, setAssigned] = useState<Job[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [talent, setTalent] = useState<PublicProfile[]>([]);
  const [boardReady, setBoardReady] = useState(false);
  const [boardError, setBoardError] = useState("");
  const mode = useHourMode();
  const preferHire = mode === "business";

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/dashboard");
  }, [loading, user, router]);

  useEffect(() => {
    if (!loading && user?.role === "admin" && mode === "admin") {
      router.replace("/admin");
    }
  }, [loading, user, mode, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setBoardError("");
    Promise.all([
      jobsApi.list({ page: 1, limit: 12, status: "open" }).then((r) => r.items ?? []),
      jobsApi.myPosted().then((r) => r.items ?? []),
      jobsApi.myAssigned().then((r) => r.items ?? []),
      proposalsApi.mine(),
      usersApi.directory({ limit: 4 }).then((r) => r.items ?? []).catch(() => [] as PublicProfile[]),
    ])
      .then(([open, myPosted, myAssigned, mine, people]) => {
        if (cancelled) return;
        setOpenJobs(open);
        setPosted(myPosted);
        setAssigned(myAssigned);
        setProposals(mine);
        setTalent(people);
        setBoardReady(true);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setBoardError(err instanceof Error ? err.message : "Could not load your board.");
        setBoardReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const pendingOut = useMemo(() => proposals.filter((p) => p.status === "pending"), [proposals]);
  const activityItems = useMemo(
    () => [...posted, ...openJobs.slice(0, 8), ...proposals],
    [posted, openJobs, proposals]
  );
  const bars = useMemo(() => weekFromDates(activityItems), [activityItems]);
  const series = useMemo(() => daySeries([...proposals, ...posted]), [proposals, posted]);

  const mix = useMemo(() => {
    const openPosted = posted.filter((j) => j.status === "open").length;
    const parts = preferHire
      ? [
          { label: "Open briefs", n: openPosted },
          { label: "Proposals", n: pendingOut.length },
          { label: "Assigned", n: assigned.length },
          { label: "Creators", n: talent.length },
        ]
      : [
          { label: "Open work", n: openJobs.length },
          { label: "Proposals", n: pendingOut.length },
          { label: "Assigned", n: assigned.length },
        ];
    const total = parts.reduce((s, p) => s + p.n, 0);
    if (total === 0) return [] as { label: string; pct: number }[];
    return parts.map((p) => ({ label: p.label, pct: Math.round((p.n / total) * 100) }));
  }, [preferHire, posted, pendingOut.length, assigned.length, talent.length, openJobs.length]);

  if (loading) {
    return <div className="empty">Loading your workspace…</div>;
  }
  if (!user) {
    return <div className="empty">Redirecting to sign in…</div>;
  }

  const first = user.first_name?.trim() || "there";
  const greeting = preferHire ? `Good morning, ${first}.` : `Good morning, ${first}.`;
  const displayName = `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || "Member";
  const avatar = initials({ first_name: user.first_name, last_name: user.last_name });
  const profilePct = user.bio && user.avatar_url ? 88 : user.bio || user.city ? 72 : 48;
  const roleLine = preferHire
    ? "Business account"
    : `${user.city ? `Creator · ${user.city}` : "Creator"}`;

  const primaryRows = preferHire
    ? posted.slice(0, 4).map((j) => (
        <div className="job-row" key={j._id}>
          <div>
            <h4 className="job-title">{j.title}</h4>
            <div className="job-meta">
              <span>{j.city || "India"}</span>
              <span>{j.category}</span>
            </div>
          </div>
          <span className={`status${j.status === "open" ? "" : " closed"}`}>{j.status}</span>
        </div>
      ))
    : openJobs.slice(0, 3).map((j) => (
        <div className="job-row" key={j._id}>
          <div>
            <h4 className="job-title">{j.title}</h4>
            <div className="job-meta">
              <span>{j.city || "India"}</span>
              <span>{j.category}</span>
            </div>
          </div>
          <div className="job-price">{money(j.budget)}</div>
        </div>
      ));

  return (
    <div className="dash-shell">
      {boardError ? <p className="admin-banner">{boardError}</p> : null}

      <div className="dash-topline">
        <div className="page-head">
          <div className="eyebrow">
            {preferHire ? "Your hiring workspace" : "Your creative workspace"}
          </div>
          <h1>{greeting}</h1>
          <p className="sub">
            {preferHire
              ? "Your projects, proposals and creative partnerships — all moving in one place."
              : "A clear view of your momentum, new opportunities and creative work."}
          </p>
        </div>
        {preferHire ? (
          <Link href="/work/new" className="btn btn-primary">
            ＋ Post a new brief
          </Link>
        ) : (
          <Link href="/work" className="btn btn-primary">
            Explore opportunities ↗
          </Link>
        )}
      </div>

      <div className="grid stats">
        {preferHire ? (
          <>
            <Stat label="Active assignments" value={String(posted.filter((j) => j.status === "open").length)} foot="Open briefs you posted" />
            <Stat label="Proposals out" value={String(pendingOut.length)} foot="Across your jobs" />
            <Stat label="Assigned" value={String(assigned.length)} foot="Work in progress" />
            <Stat label="Creators nearby" value={boardReady ? String(talent.length) : "…"} foot="From the directory" />
          </>
        ) : (
          <>
            <Stat label="Open jobs" value={boardReady ? String(openJobs.length) : "…"} foot="Live on the board" />
            <Stat label="Proposals sent" value={String(proposals.length)} foot="Across active jobs" />
            <Stat label="Assigned" value={String(assigned.length)} foot="Your bookings" />
            <Stat
              label="Profile completeness"
              value={`${profilePct}%`}
              foot="Based on bio, city, and photo"
            />
          </>
        )}
      </div>

      <div className="dash-hero-grid">
        <section className="dash-feature">
          <div>
            <div className="eyebrow">
              {preferHire ? "Build your next great team" : "Make your next move count"}
            </div>
            <h2>
              {preferHire
                ? "Find the right creative. Make something remarkable."
                : "Your next great assignment starts with being seen."}
            </h2>
            <p>
              {preferHire
                ? "Discover exceptional photographers, filmmakers and creators for the work you have in mind."
                : "Keep your portfolio fresh, respond to great briefs and turn your creative skills into meaningful work."}
            </p>
            {preferHire ? (
              <Link href="/talent" className="btn">
                Find talent ↗
              </Link>
            ) : (
              <Link href="/work" className="btn">
                Browse open jobs ↗
              </Link>
            )}
          </div>
          <div className="feature-foot">
            <span />
            {preferHire
              ? "Your next project deserves the right talent"
              : "Your creative workspace · All in one place"}
          </div>
        </section>

        <section className="panel dash-sidecard">
          <div>
            <div className="dash-side-head">
              <strong>{preferHire ? "Your hiring profile" : "Your public profile"}</strong>
              <span className="live-pill">● Visible</span>
            </div>
            <div className="dash-profile-row">
              <div className="dash-avatar">{avatar}</div>
              <div>
                <h3>{displayName}</h3>
                <p>{roleLine}</p>
              </div>
            </div>
            <div className="dash-progress-label">
              <span>{preferHire ? "Hiring profile" : "Profile completeness"}</span>
              <b>{profilePct}%</b>
            </div>
            <div className="dash-progress">
              <span style={{ width: `${profilePct}%` }} />
            </div>
          </div>
          <div className="dash-quick-grid">
            <div className="dash-quick">
              <b>{openJobs.length}</b>
              <span>Open</span>
            </div>
            <div className="dash-quick">
              <b>{pendingOut.length}</b>
              <span>Applied</span>
            </div>
            <div className="dash-quick">
              <b>{assigned.length}</b>
              <span>Booked</span>
            </div>
          </div>
        </section>
      </div>

      <div className="dash-analytics">
        <section className="panel chart-panel">
          <div className="panel-head">
            <h3>{preferHire ? "Proposal activity" : "Your activity"}</h3>
            <span className="tag">This week</span>
          </div>
          <div className="chart-big">{bars.reduce((s, b) => s + b.value, 0)}</div>
          <div className="chart-caption">Events from your posts and proposals this week</div>
          <div className="bar-chart">
            {bars.map((bar) => (
              <div key={bar.label} className={`bar-col${bar.highlight ? " active" : ""}`}>
                <i style={{ height: `${bar.pct}%` }} />
                <small>{bar.label}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel-head">
            <h3>{preferHire ? "Brief categories" : "Creative focus"}</h3>
            <span className="tag gray">Board</span>
          </div>
          <div className="insight-list">
            {mix.length ? (
              mix.map((row) => (
                <div className="insight-row" key={row.label}>
                  <span>{row.label}</span>
                  <div className="insight-track">
                    <i style={{ width: `${Math.max(4, row.pct)}%` }} />
                  </div>
                  <b>{row.pct}%</b>
                </div>
              ))
            ) : (
              <p className="empty" style={{ padding: "12px 0" }}>
                Mix appears when you have jobs or proposals on the board.
              </p>
            )}
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel-head">
            <h3>{preferHire ? "Hiring momentum" : "Board activity"}</h3>
            <span className="tag gray">7 days</span>
          </div>
          <div className="chart-big">{series.total}</div>
          <div className="chart-caption">Posts and proposals in the last 7 days</div>
          <div className="area-wrap">
            <svg viewBox="0 0 340 105" preserveAspectRatio="none" aria-label="Activity trend chart">
              <defs>
                <linearGradient id="dashArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#aaa2f2" stopOpacity=".48" />
                  <stop offset="100%" stopColor="#aaa2f2" stopOpacity=".03" />
                </linearGradient>
              </defs>
              <path d={series.area} fill="url(#dashArea)" />
              <path
                d={series.line}
                fill="none"
                stroke="#9990e8"
                strokeWidth="2.2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <div className="area-stats">
            <div>
              <b>{series.total}</b>
              <small>Last 7 days</small>
            </div>
            <div>
              <b>{posted.length}</b>
              <small>Your posts</small>
            </div>
            <div>
              <b>{proposals.length}</b>
              <small>Your proposals</small>
            </div>
          </div>
        </section>
      </div>

      <div className="dash-bottom-grid">
        <section className="dash-promo">
          <div className="eyebrow">{preferHire ? "Make hiring simpler" : "Stand out from the crowd"}</div>
          <h3>
            {preferHire
              ? "Great work starts with a clear brief."
              : "Your portfolio is your first impression."}
          </h3>
          <p>
            {preferHire
              ? "A detailed brief helps talented people understand exactly what you need."
              : "Add recent work and specialties so the right clients can find you."}
          </p>
          <Link href={preferHire ? "/work/new" : "/profile"}>
            {preferHire ? "Create a job brief" : "Improve your profile"} ↗
          </Link>
        </section>

        <section className="panel dash-recommend">
          <div className="panel-head">
            <h3>{preferHire ? "Explore creative disciplines" : "Explore more opportunities"}</h3>
            <Link href={preferHire ? "/talent" : "/work"}>View all ↗</Link>
          </div>
          <div className="recommend-list">
            {preferHire
              ? talent.slice(0, 3).map((person) => (
                  <Link key={person.id} href={`/talent/${person.id}`} className="recommend-item">
                    <div className="recommend-thumb">
                      {person.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={person.avatar_url}
                          alt=""
                          style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 10 }}
                        />
                      ) : (
                        initials(person)
                      )}
                    </div>
                    <b>{fullName(person) || "Talent"}</b>
                    <small>
                      {person.city || "India"}
                      {person.hourly_rate != null ? ` · ₹${person.hourly_rate}/hr` : ""}
                    </small>
                  </Link>
                ))
              : openJobs.slice(0, 3).map((job) => (
                  <Link key={job._id} href={`/work/${job._id}`} className="recommend-item">
                    <div className="recommend-thumb">◉</div>
                    <b>{job.title}</b>
                    <small>
                      {money(job.budget)}
                      {job.city ? ` · ${job.city}` : ""}
                    </small>
                  </Link>
                ))}
            {preferHire && talent.length === 0 && boardReady ? (
              <p className="empty" style={{ gridColumn: "1 / -1" }}>
                No creators in the directory yet.{" "}
                <Link href="/talent">Open the directory</Link>
              </p>
            ) : null}
            {!preferHire && openJobs.length === 0 && boardReady ? (
              <p className="empty" style={{ gridColumn: "1 / -1" }}>
                No open jobs right now.{" "}
                <Link href="/work">Check the board</Link>
              </p>
            ) : null}
          </div>
        </section>
      </div>

      <div className="grid two-col">
        <section className="panel dash-list-panel">
          <div className="panel-head">
            <h3>{preferHire ? "Your active assignments" : "Recommended opportunities"}</h3>
            <Link href={preferHire ? "/work" : "/work"}>View all ↗</Link>
          </div>
          <div className="job-list">
            {primaryRows.length ? primaryRows : <div className="empty">Nothing here yet — post or browse to fill this list.</div>}
          </div>
        </section>
        <section className="panel dash-list-panel">
          <div className="panel-head">
            <h3>Recent activity</h3>
            <Link href="/notifications">See all ↗</Link>
          </div>
          <div className="activity">
            <span className="activity-dot" />
            <p>
              <b>Open jobs on the board</b>
              <br />
              {boardReady ? `${openJobs.length} live assignment${openJobs.length === 1 ? "" : "s"}.` : "Loading…"}
            </p>
          </div>
          <div className="activity">
            <span className="activity-dot" />
            <p>
              <b>Your proposals</b>
              <br />
              {pendingOut.length} pending · {proposals.length} total
            </p>
          </div>
          <div className="activity">
            <span className="activity-dot" />
            <p>
              <b>Assigned work</b>
              <br />
              {assigned.length} booking{assigned.length === 1 ? "" : "s"} on your ledger
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
