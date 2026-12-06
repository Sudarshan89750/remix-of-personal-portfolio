"use client";

import { useEffect, useState } from "react";
import { categoriesApi } from "@/lib/api";
import { JOB_CATEGORIES } from "@/lib/categories";
import type { JobCategoryRecord } from "@/lib/types";

const FALLBACK: JobCategoryRecord[] = JOB_CATEGORIES.map((name, i) => ({
  id: `fallback-${i}`,
  name,
  slug: name.toLowerCase().replace(/\s+/g, "-"),
  sortOrder: (i + 1) * 10,
  isActive: true,
  subcategories: [],
}));

export function useCategories(opts?: { includeInactive?: boolean }) {
  const [tree, setTree] = useState<JobCategoryRecord[]>(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function reload() {
    setLoading(true);
    setError("");
    try {
      const list = await categoriesApi.list({ includeInactive: opts?.includeInactive });
      setTree(list.length ? list : FALLBACK);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load categories.");
      setTree(FALLBACK);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const list = await categoriesApi.list({ includeInactive: opts?.includeInactive });
        if (!cancelled) setTree(list.length ? list : FALLBACK);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load categories.");
          setTree(FALLBACK);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [opts?.includeInactive]);

  return { tree, loading, error, reload };
}
