import type { JobCategoryRecord } from "@/lib/types";

/** Fallback taxonomy when the API is cold or offline. */
export const JOB_CATEGORIES = [
  "Content creators",
  "Social media management",
  "Video editing",
  "Writing and scripts",
  "Design for social",
  "Photography",
  "Videography",
  "Influencers and talent",
  "Marketing and brand",
  "Community and ops",
  "Music and audio",
  "Other",
] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];

export const JOB_CATEGORY_FILTERS = ["All", ...JOB_CATEGORIES] as const;

/** Old marketplace labels still in the DB map into the creator taxonomy. */
const LEGACY_MAP: Record<string, JobCategory> = {
  "Content and social": "Content creators",
  "Writing and editing": "Writing and scripts",
  "Design and creative": "Design for social",
  "Models and talent": "Influencers and talent",
  "Music and performance": "Music and audio",
  "Business support": "Community and ops",
  "Events and hospitality": "Videography",
  "Tech and web": "Other",
  Weddings: "Photography",
  Portraits: "Photography",
  Editorial: "Photography",
  Events: "Videography",
  Commercial: "Photography",
  Product: "Photography",
  Documentary: "Videography",
  Food: "Photography",
  Creative: "Design for social",
};

export function normalizeCategory(raw: string | null | undefined): string {
  const value = (raw ?? "").trim();
  if (!value) return "Other";
  if ((JOB_CATEGORIES as readonly string[]).includes(value)) return value;
  if (LEGACY_MAP[value]) return LEGACY_MAP[value];
  return value;
}

export function slugifyLabel(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function categoryNames(tree: JobCategoryRecord[]): string[] {
  const names = tree.filter((c) => c.isActive).map((c) => c.name);
  return names.length ? names : [...JOB_CATEGORIES];
}

export function categoryFilterNames(tree: JobCategoryRecord[]): string[] {
  return ["All", ...categoryNames(tree)];
}

export function subcategoriesFor(
  tree: JobCategoryRecord[],
  categoryName: string
): string[] {
  const match = tree.find((c) => c.name === categoryName && c.isActive);
  if (!match) return [];
  return match.subcategories.filter((s) => s.isActive).map((s) => s.name);
}
