export const JOB_CATEGORIES = [
  "Weddings",
  "Portraits",
  "Editorial",
  "Events",
  "Commercial",
  "Product",
  "Documentary",
  "Food",
] as const;

export type JobCategory = (typeof JOB_CATEGORIES)[number];

export const JOB_CATEGORY_FILTERS = ["All", ...JOB_CATEGORIES] as const;
