"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { jobsApi, ApiError } from "@/lib/api";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";
import { DigitField } from "@/components/digit-field";
import { categoryNames, subcategoriesFor } from "@/lib/categories";
import { useCategories } from "@/lib/use-categories";
import { BidBar } from "@/components/bid-bar";
import { signalSuccess } from "@/lib/signal";

export default function NewWorkPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useRequireAuth();
  const { tree } = useCategories();
  const names = useMemo(() => categoryNames(tree), [tree]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("");
  const [subcategory, setSubcategory] = useState("");
  const [budget, setBudget] = useState("");
  const [city, setCity] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [duration, setDuration] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!category && names[0]) setCategory(names[0]);
  }, [category, names]);

  const subs = useMemo(() => subcategoriesFor(tree, category), [tree, category]);

  useEffect(() => {
    if (subcategory && !subs.includes(subcategory)) setSubcategory("");
  }, [subs, subcategory]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const amount = Number(budget);
    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }
    if (!budget.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError("Enter a budget greater than zero.");
      return;
    }
    if (files.length > 4) {
      setError("A brief can carry up to 4 images.");
      return;
    }
    if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
      setError("The close time has to be in the future.");
      return;
    }
    setBusy(true);
    try {
      const imageUrls: string[] = [];
      for (const file of files) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/media/upload", { method: "POST", body });
        const json = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !json.url) throw new Error(json.error || "Could not store the image.");
        imageUrls.push(json.url);
      }
      const job = await jobsApi.create({
        title: title.trim(),
        description: description.trim(),
        category,
        subcategory: subcategory || undefined,
        budget: amount,
        city: city.trim() || undefined,
        eventDate: eventDate || undefined,
        duration: duration.trim() || undefined,
        imageUrls,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      });
      signalSuccess();
      router.push(`/work/${job._id}`);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not create job.";
      setError(message);
    } finally {
      setBusy(false);
    }
  }

  if (authLoading || !user) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className="app-page" style={{ maxWidth: 720 }}>
      <Link href="/work" className="meta">
        ← Work
      </Link>
      <div className="micro" style={{ marginTop: 24 }}>
        New brief
      </div>
      <h1 className="dash-title" style={{ marginTop: 10 }}>
        Post work
      </h1>
      <p className="meta" style={{ marginTop: 8 }}>
        Published jobs are visible to talent immediately.
      </p>

      <form id="new-job" onSubmit={onSubmit} style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 20 }}>
        <label>
          <span className="meta">Title</span>
          <input
            className="input-field"
            style={{ marginTop: 8, width: "100%" }}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Reel editor + captions — Mumbai · 10 videos"
            maxLength={140}
            required
          />
        </label>
        <label>
          <span className="meta">Description</span>
          <textarea
            className="input-field"
            style={{ marginTop: 8, width: "100%", minHeight: 140, resize: "vertical" }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Scope, deliverables, timeline…"
            maxLength={4000}
            required
          />
        </label>
        <div className="stack-sm" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <label>
            <span className="meta">Category</span>
            <select
              className="input-field"
              style={{ marginTop: 8, width: "100%" }}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setSubcategory("");
              }}
              required
            >
              {names.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="meta">Subcategory {subs.length ? "" : "(optional)"}</span>
            <select
              className="input-field"
              style={{ marginTop: 8, width: "100%" }}
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              disabled={!subs.length}
            >
              <option value="">{subs.length ? "Select subcategory" : "No subcategories yet"}</option>
              {subs.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
        <DigitField label="Budget (INR)" value={budget} onChange={setBudget} />
        <div className="stack-sm" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <label>
            <span className="meta">City (optional)</span>
            <input
              className="input-field"
              style={{ marginTop: 8, width: "100%" }}
              value={city}
              maxLength={80}
              onChange={(e) => setCity(e.target.value)}
            />
          </label>
          <label>
            <span className="meta">Event date (optional)</span>
            <input
              className="input-field"
              style={{ marginTop: 8, width: "100%" }}
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </label>
        </div>
        <label>
          <span className="meta">Photos (optional, up to 4)</span>
          <input
            className="input-field"
            style={{ marginTop: 8, width: "100%" }}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 4))}
          />
        </label>
        <label>
          <span className="meta">Open until (optional)</span>
          <input
            className="input-field"
            style={{ marginTop: 8, width: "100%" }}
            type="datetime-local"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
          />
          <span className="meta" style={{ display: "block", marginTop: 8 }}>
            Leave this blank and the brief stays open until you close it.
          </span>
        </label>
        <label>
          <span className="meta">Duration (optional)</span>
          <input
            className="input-field"
            style={{ marginTop: 8, width: "100%" }}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g. 2 days, half day"
          />
        </label>
        {error ? <p style={{ color: "var(--color-destructive)", fontSize: 14 }}>{error}</p> : null}
        <BidBar label="Budget" amount={Number(budget) > 0 ? Number(budget) : null}>
          <button type="submit" className="btn-dark" disabled={busy} style={{ opacity: busy ? 0.7 : 1 }}>
            {busy ? "Publishing…" : "Publish"}
          </button>
        </BidBar>
      </form>
    </div>
  );
}
