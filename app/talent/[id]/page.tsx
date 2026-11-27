import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { InviteTalent } from "@/components/invite-talent";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

const PROFILE_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type TalentCard = {
  id: string;
  first_name: string;
  last_name: string;
  bio: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  avatar_url: string | null;
  skills: string[] | null;
  hourly_rate: number | null;
};

const loadTalent = cache(async (id: string): Promise<TalentCard | null> => {
  if (!PROFILE_ID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, bio, city, state, country, avatar_url, skills, hourly_rate")
    .eq("id", id)
    .eq("role", "talent")
    .eq("status", "approved")
    .maybeSingle();
  if (error || !data) return null;
  return data as TalentCard;
});

function displayName(profile: TalentCard): string {
  return `${profile.first_name} ${profile.last_name}`.trim() || "Talent";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const profile = await loadTalent(id);
  if (!profile) {
    return pageMetadata({
      title: "Profile not found",
      description: "This PhotoGigs talent profile does not exist.",
      noIndex: true,
      omitCanonical: true,
    });
  }
  const name = displayName(profile);
  const place = [profile.city, profile.state].filter(Boolean).join(", ");
  const skill = profile.skills?.[0];
  return pageMetadata({
    title: place ? `${name} — ${place}` : name,
    description:
      profile.bio?.slice(0, 160) ||
      `${name} is talent on PhotoGigs${skill ? `, ${skill}` : ""}${place ? ` in ${place}` : ""}.`,
    path: `/talent/${profile.id}`,
  });
}

export default async function TalentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await loadTalent(id);
  if (!profile) notFound();

  const name = displayName(profile);
  const place = [profile.city, profile.state, profile.country].filter(Boolean).join(", ");
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const signedIn = !!auth.user;
  const viewerId = auth.user?.id;
  let viewerRole: string | null = null;
  if (viewerId) {
    const { data: me } = await supabase.from("profiles").select("role").eq("id", viewerId).maybeSingle();
    viewerRole = me?.role ?? null;
  }
  const { data: reviewRows } = await supabase
    .from("job_reviews")
    .select("id, rating, body")
    .eq("subject_id", profile.id)
    .order("created_at", { ascending: false });
  const reviews = (reviewRows ?? []) as { id: string; rating: number; body: string }[];
  const average =
    reviews.length > 0 ? reviews.reduce((sum, row) => sum + Number(row.rating), 0) / reviews.length : null;

  return (
    <div
      className={signedIn ? "app-page" : "hour-page"}
      style={{ maxWidth: 960, padding: signedIn ? undefined : "56px 48px 120px" }}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          name,
          mainEntity: {
            "@type": "Person",
            name,
            description: profile.bio || undefined,
            homeLocation: place || undefined,
            knowsAbout: profile.skills ?? undefined,
          },
        }}
      />
      <Link href={signedIn ? "/talent" : "/"} className="meta" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        ← {signedIn ? "Talent" : "Home"}
      </Link>

      <header style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
        <div
          style={{
            width: 112,
            height: 112,
            border: "1px solid var(--color-line)",
            background: "var(--color-paper2)",
            overflow: "hidden",
          }}
        >
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : null}
        </div>
        <div style={{ flex: 1, minWidth: 240 }}>
          <div className="micro">Talent profile</div>
          <h1 className="dash-title" style={{ marginTop: 8 }}>
            {name}
          </h1>
          <p style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, color: "var(--color-soft)", fontSize: 14 }}>
            {place || "Location on request"}
          </p>
          {profile.hourly_rate != null ? (
            <p className="meta" style={{ marginTop: 12 }}>
              From ₹{Number(profile.hourly_rate).toLocaleString("en-IN")} / hr
            </p>
          ) : null}
        </div>
      </header>

      <div className="talent-detail-grid" style={{ marginTop: 40 }}>
        <div>
          <section style={{ borderTop: "1px solid var(--color-line)", paddingTop: 24 }}>
            <h2 className="meta">About</h2>
            <p style={{ marginTop: 16, lineHeight: 1.7 }}>{profile.bio || "No bio yet."}</p>
            {(profile.skills?.length ?? 0) > 0 ? (
              <ul style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 8, listStyle: "none", padding: 0 }}>
                {profile.skills!.map((skill) => (
                  <li key={skill} className="micro" style={{ border: "1px solid var(--color-line)", padding: "6px 10px" }}>
                    {skill}
                  </li>
                ))}
              </ul>
            ) : null}
            {average != null ? (
              <p className="meta" style={{ marginTop: 16 }}>
                {average.toFixed(1)} from {reviews.length} review{reviews.length === 1 ? "" : "s"}
              </p>
            ) : null}
            {reviews.length > 0 ? (
              <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                {reviews.map((review) => (
                  <p key={review.id} style={{ fontSize: 15, lineHeight: 1.6 }}>
                    <span className="micro">{review.rating} / 5</span>
                    {review.body ? <span style={{ display: "block", marginTop: 4 }}>{review.body}</span> : null}
                  </p>
                ))}
              </div>
            ) : null}
          </section>
        </div>

        <aside style={{ border: "1px solid var(--color-line)", padding: 24, alignSelf: "start", background: "var(--color-paper2)" }}>
          <Link
            href={signedIn ? "/work/new" : "/signup?type=business"}
            className="btn-join"
            style={{ width: "100%", display: "inline-block", textAlign: "center" }}
          >
            {signedIn ? "Post a job" : "Join to hire"}
          </Link>
          <Link href={signedIn ? "/work" : "/login"} className="meta" style={{ display: "block", marginTop: 16, textAlign: "center" }}>
            {signedIn ? "Browse open work" : "Sign in"}
          </Link>
          {signedIn && viewerId && viewerId !== profile.id && (viewerRole === "business" || viewerRole === "admin") ? (
            <InviteTalent talentId={profile.id} />
          ) : null}
        </aside>
      </div>
    </div>
  );
}
