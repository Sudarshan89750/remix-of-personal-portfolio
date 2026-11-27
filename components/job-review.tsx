"use client";

import { FormEvent, useEffect, useState } from "react";
import { reviewsApi } from "@/lib/api";

export function JobReviewForm({ jobId, subjectId }: { jobId: string; subjectId: string }) {
  const [rating, setRating] = useState("5");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    reviewsApi
      .mine(jobId)
      .then((row) => {
        if (row) setDone(true);
      })
      .catch(() => setDone(false));
  }, [jobId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await reviewsApi.create({ jobId, subjectId, rating: Number(rating), note });
      setDone(true);
      setBusy(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the review.");
      setBusy(false);
    }
  }

  return (
    <section style={{ marginTop: 56, paddingTop: 32, borderTop: "1px solid var(--color-line)" }}>
      <h2 style={{ fontSize: "1.75rem" }}>Review</h2>
      {done ? (
        <p className="meta" style={{ marginTop: 8 }}>
          Your review is filed.
        </p>
      ) : (
        <form onSubmit={onSubmit} style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12, maxWidth: 560 }}>
          {error ? <p style={{ color: "var(--color-destructive)" }}>{error}</p> : null}
          <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span className="meta">Rating, 1 to 5</span>
            <select className="input-field" value={rating} onChange={(e) => setRating(e.target.value)} aria-label="Rating">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span className="meta">Note</span>
            <textarea
              className="input-field"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              rows={3}
              style={{ width: "100%" }}
              aria-label="Review note"
            />
          </label>
          <button type="submit" className="btn-dark" disabled={busy} style={{ alignSelf: "flex-start" }}>
            {busy ? "Saving…" : "File review"}
          </button>
        </form>
      )}
    </section>
  );
}
