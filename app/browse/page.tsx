import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, webPageJsonLd, breadcrumbJsonLd, siteUrl } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

export const metadata = pageMetadata({
  title: "Browse work and talent",
  description:
    "Preview open gigs and approved talent on PhotoGigs. Sign in to apply, post a job, or hire.",
  path: "/browse",
  keywords: [
    "PhotoGigs browse",
    "gigs India",
    "hire talent India",
    "freelance jobs Mumbai",
    "creative gigs India",
  ],
});

export const dynamic = "force-dynamic";

function money(n: number) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

export default async function BrowsePage() {
  const supabase = await createClient();
  const [{ data: jobs }, { data: talent }] = await Promise.all([
    supabase
      .from("jobs")
      .select("id, title, category, budget, city, status, expires_at")
      .eq("status", "open")
      .or("expires_at.is.null,expires_at.gt.now()")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("profiles")
      .select("id, first_name, last_name, city, skills, hourly_rate")
      .eq("role", "talent")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const openJobs = jobs ?? [];
  const people = talent ?? [];

  return (
    <div className="hour-page" style={{ minHeight: "100vh", padding: "clamp(48px, 8vw, 80px) clamp(20px, 4vw, 48px) 96px" }}>
      <JsonLd
        data={[
          webPageJsonLd({
            name: "Browse PhotoGigs",
            description: "Open gigs and talent on PhotoGigs in India.",
            path: "/browse",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Browse", path: "/browse" },
          ]),
        ]}
      />
      <div className="micro">Browse / public</div>
      <h1
        style={{
          marginTop: 16,
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(42px, 5vw, 72px)",
          fontWeight: 400,
          letterSpacing: "-.02em",
          lineHeight: 0.92,
          maxWidth: "14ch",
        }}
      >
        Find work. Hire talent.
      </h1>
      <p style={{ marginTop: 20, maxWidth: "46ch", fontSize: 16, lineHeight: 1.6, color: "var(--color-soft)" }}>
        A public look at open briefs and approved profiles. Sign in to apply, post, invite, or message.
      </p>
      <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/signup" className="btn-join">
          Create account
        </Link>
        <Link href="/login?next=/work" className="btn-dark">
          Sign in to the board
        </Link>
      </div>

      <section style={{ marginTop: 64 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline" }}>
          <h2 style={{ fontSize: "1.75rem" }}>Open work</h2>
          <Link href="/login?next=/work" className="meta">
            Full board
          </Link>
        </div>
        {openJobs.length === 0 ? (
          <p className="meta" style={{ marginTop: 20 }}>
            No open briefs right now.
          </p>
        ) : (
          <div className="dash-board" style={{ marginTop: 20 }}>
            {openJobs.map((job) => (
              <Link key={job.id} href={`/login?next=${encodeURIComponent(`/work/${job.id}`)}`} className="dash-list-row">
                <div>
                  <div className="name">{job.title}</div>
                  <div className="micro" style={{ marginTop: 4 }}>
                    {job.category}
                    {job.city ? ` · ${job.city}` : ""}
                  </div>
                </div>
                <div className="amt">{money(Number(job.budget))}</div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginTop: 64 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline" }}>
          <h2 style={{ fontSize: "1.75rem" }}>Talent</h2>
          <Link href="/login?next=/talent" className="meta">
            Directory
          </Link>
        </div>
        {people.length === 0 ? (
          <p className="meta" style={{ marginTop: 20 }}>
            No public profiles yet.
          </p>
        ) : (
          <div className="dash-board" style={{ marginTop: 20 }}>
            {people.map((person) => {
              const name = `${person.first_name ?? ""} ${person.last_name ?? ""}`.trim() || "Talent";
              const skill = Array.isArray(person.skills) ? person.skills[0] : null;
              return (
                <Link key={person.id} href={`/talent/${person.id}`} className="dash-list-row">
                  <div>
                    <div className="name">{name}</div>
                    <div className="micro" style={{ marginTop: 4 }}>
                      {[person.city, skill].filter(Boolean).join(" · ") || "On PhotoGigs"}
                    </div>
                  </div>
                  {person.hourly_rate != null ? (
                    <div className="amt">From {money(Number(person.hourly_rate))}/hr</div>
                  ) : null}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <p className="meta" style={{ marginTop: 48 }}>
        Site: {siteUrl().replace(/^https?:\/\//, "")}
      </p>
    </div>
  );
}
