"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { jobsApi, ApiError } from "@/lib/api";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";

const CATEGORIES = ["Creative", "Events", "Hospitality", "Retail", "Campaigns", "Operations"];

export default function NewWorkPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useRequireAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Creative");
  const [budget, setBudget] = useState("");
  const [city, setCity] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [duration, setDuration] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const amount = Number(budget);
    if (!title.trim() || !description.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError("Title, description, and a valid budget are required.");
      return;
    }
    setBusy(true);
    try {
      const job = await jobsApi.create({
        title: title.trim(),
        description: description.trim(),
        category,
        budget: amount,
        city: city.trim() || undefined,
        eventDate: eventDate || undefined,
        duration: duration.trim() || undefined,
      });
      router.push(`/work/${job._id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create job.");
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

      <form onSubmit={onSubmit} style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 20 }}>
        <label>
          <span className="meta">Title</span>
          <input
            className="input-field"
            style={{ marginTop: 8, width: "100%" }}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Wedding photographer — Jaipur"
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
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <label>
            <span className="meta">Category</span>
            <select
              className="input-field"
              style={{ marginTop: 8, width: "100%" }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="meta">Budget (INR)</span>
            <input
              className="input-field"
              style={{ marginTop: 8, width: "100%" }}
              type="number"
              min={1}
              step={1}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              required
            />
          </label>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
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
        <button type="submit" className="btn-dark" disabled={busy} style={{ alignSelf: "flex-start", opacity: busy ? 0.7 : 1 }}>
          {busy ? "Publishing…" : "Publish"} <span>→</span>
        </button>
      </form>
    </div>
  );
}
