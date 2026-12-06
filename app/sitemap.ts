import type { MetadataRoute } from "next";
import { LOANS } from "@/lib/loans";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const ROUTES: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[0]["changeFrequency"];
  priority: number;
}[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/browse", changeFrequency: "daily", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/loans", changeFrequency: "monthly", priority: 0.8 },
  ...LOANS.map((loan) => ({
    path: `/loans/${loan.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: "/business", changeFrequency: "monthly", priority: 0.85 },
  { path: "/signup", changeFrequency: "monthly", priority: 0.7 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/upcoming", changeFrequency: "monthly", priority: 0.4 },
];

async function publicTalentPaths(): Promise<string[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const res = await fetch(
      `${url}/rest/v1/profiles?select=id&role=eq.talent&status=eq.approved&limit=500`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { revalidate: 3600 },
      }
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as { id?: string }[];
    return rows.flatMap((row) => (row.id ? [`/talent/${row.id}`] : []));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const talent = await publicTalentPaths();
  return [
    ...ROUTES.map((route) => ({
      url: `${base}${route.path}`,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...talent.map((path) => ({
      url: `${base}${path}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
