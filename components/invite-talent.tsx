"use client";

import { FormEvent, useEffect, useState } from "react";
import { invitesApi, jobsApi } from "@/lib/api";
import type { Job } from "@/lib/types";

export function InviteTalent({ talentId }: { talentId: string }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobId, setJobId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    jobsApi
      .myPosted()
      .then((data) => {
        const open = (data.items ?? []).filter((job) => job.status === "open");
        setJobs(open);
        setJobId(open[0]?._id ?? "");
      })
      .catch(() => setJobs([]));
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!jobId) return;
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await invitesApi.send(jobId, talentId);
      setMessage("Invited.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the invite.");
    } finally {
      setBusy(false);
    }
  }

  if (jobs.length === 0) {
    return <p className="meta" style={{ marginTop: 16 }}>Post an open brief before you invite.</p>;
  }

  return (
    <form onSubmit={onSubmit} style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 10 }}>
      {error ? <p style={{ color: "var(--color-destructive)", fontSize: 14 }}>{error}</p> : null}
      {message ? <p className="meta">{message}</p> : null}
      <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="meta">Invite to a brief</span>
        <select className="input-field" value={jobId} onChange={(e) => setJobId(e.target.value)} aria-label="Brief">
          {jobs.map((job) => (
            <option key={job._id} value={job._id}>
              {job.title}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn-dark" disabled={busy}>
        {busy ? "Sending…" : "Invite"}
      </button>
    </form>
  );
}
