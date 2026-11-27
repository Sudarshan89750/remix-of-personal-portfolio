"use client";

import { FormEvent, useEffect, useState } from "react";
import { messagesApi } from "@/lib/api";
import type { JobMessage } from "@/lib/types";

export function JobThread({ jobId, userId }: { jobId: string; userId: string }) {
  const [rows, setRows] = useState<JobMessage[]>([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    messagesApi
      .list(jobId)
      .then(setRows)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load notes."));
  }, [jobId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await messagesApi.send(jobId, body);
      setBody("");
      setRows(await messagesApi.list(jobId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the note.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ marginTop: 56, paddingTop: 32, borderTop: "1px solid var(--color-line)" }}>
      <h2 style={{ fontSize: "1.75rem" }}>Notes</h2>
      <p className="meta" style={{ marginTop: 8 }}>
        Arrange the shoot here. Payment stays between you.
      </p>
      {error ? <p style={{ marginTop: 12, color: "var(--color-destructive)" }}>{error}</p> : null}
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.length === 0 ? <p className="meta">No notes yet.</p> : null}
        {rows.map((row) => (
          <p key={row.id} style={{ fontSize: 15, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
            <span className="micro">{row.senderId === userId ? "You" : "Them"}</span>
            <span style={{ display: "block", marginTop: 4 }}>{row.body}</span>
          </p>
        ))}
      </div>
      <form onSubmit={onSubmit} style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12, maxWidth: 560 }}>
        <textarea
          className="input-field"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={2000}
          required
          rows={3}
          aria-label="Note"
          style={{ width: "100%" }}
        />
        <button type="submit" className="btn-dark" disabled={busy} style={{ alignSelf: "flex-start" }}>
          {busy ? "Sending…" : "Send note"}
        </button>
      </form>
    </section>
  );
}
