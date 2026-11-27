"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { jobsApi, proposalsApi, usersApi, ApiError } from "@/lib/api";
import { jobExpired } from "@/lib/supabase-data";
import { fullName, type Job, type Proposal } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";
import { BidBar } from "@/components/bid-bar";
import { JobThread } from "@/components/job-thread";
import { JobReviewForm } from "@/components/job-review";

function money(n: number) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

export default function WorkDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, loading: authLoading } = useRequireAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [myProposal, setMyProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [proposedPrice, setProposedPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionBusy, setActionBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [names, setNames] = useState<Record<string, string>>({});

  const isOwner = !!(user && job && job.clientId === user.id);
  const isAssignee = !!(user && job && job.freelancerId === user.id);
  const expired = !!(job && jobExpired(job));
  const canApply = !!(user && job && job.status === "open" && !expired && !isOwner);
  const hired = !!(job && job.freelancerId && (job.status === "assigned" || job.status === "closed"));
  const agreed = hired
    ? proposals.find((p) => p.status === "accepted") ?? (myProposal?.status === "accepted" ? myProposal : null)
    : null;
  const canNote = !!(user && job && (isOwner || isAssignee || myProposal));
  const reviewSubject = isOwner ? job?.freelancerId : isAssignee ? job?.clientId : undefined;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const j = await jobsApi.get(params.id);
      setJob(j);
      setProposedPrice(String(j.budget ?? ""));

      const [forJob, mine] = await Promise.all([
        proposalsApi.forJob(params.id).catch(() => [] as Proposal[]),
        proposalsApi.mine().catch(() => [] as Proposal[]),
      ]);
      setProposals(forJob);
      setMyProposal(mine.find((p) => p.jobId === params.id) ?? null);

      const ids = Array.from(
        new Set([j.clientId, j.freelancerId, ...forJob.map((p) => p.freelancerId)].filter((x): x is string => !!x))
      );
      const found = await Promise.all(
        ids.map((id) =>
          usersApi
            .getPublic(id)
            .then((p) => [id, fullName(p) || "Member"] as const)
            .catch(() => [id, "Member"] as const)
        )
      );
      setNames(Object.fromEntries(found));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Job not found.");
      setJob(null);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (authLoading) return;
    void load();
  }, [authLoading, load]);

  async function onProposal(e: FormEvent) {
    e.preventDefault();
    if (!job) return;
    setMsg("");
    const price = Number(proposedPrice);
    if (!coverLetter.trim() || !Number.isFinite(price) || price <= 0) {
      setMsg("Cover letter and a valid price are required.");
      return;
    }
    setSubmitting(true);
    try {
      const p = await proposalsApi.create({
        jobId: job._id,
        coverLetter: coverLetter.trim(),
        proposedPrice: price,
      });
      setMyProposal(p);
      setCoverLetter("");
      setMsg("Proposal sent.");
      await load();
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "Could not submit proposal.");
    } finally {
      setSubmitting(false);
    }
  }

  async function accept(id: string) {
    setActionBusy(id);
    setMsg("");
    try {
      const updated = await proposalsApi.accept(id);
      setJob(updated);
      setMsg("Proposal accepted. Job assigned.");
      await load();
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "Could not accept proposal.");
    } finally {
      setActionBusy("");
    }
  }

  async function reject(id: string) {
    setActionBusy(id);
    setMsg("");
    try {
      await proposalsApi.reject(id);
      setMsg("Proposal rejected.");
      await load();
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "Could not reject proposal.");
    } finally {
      setActionBusy("");
    }
  }

  async function withdraw(id: string) {
    setActionBusy(id);
    setMsg("");
    try {
      await proposalsApi.withdraw(id);
      setMsg("Proposal withdrawn.");
      await load();
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "Could not withdraw proposal.");
    } finally {
      setActionBusy("");
    }
  }

  async function closeJob() {
    if (!job) return;
    setActionBusy("close");
    setMsg("");
    try {
      const updated = await jobsApi.close(job._id);
      setJob(updated);
      setMsg(job.status === "assigned" ? "Marked complete. You can both leave a review." : "Job closed.");
    } catch (err) {
      setMsg(err instanceof ApiError ? err.message : "Could not close job.");
    } finally {
      setActionBusy("");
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
    <div className="app-page" style={{ maxWidth: 900 }}>
      <Link href="/work" className="meta">
        ← Work
      </Link>

      {loading ? (
        <div style={{ marginTop: 48, display: "flex", justifyContent: "center" }}>
          <Spinner />
        </div>
      ) : error || !job ? (
        <p style={{ marginTop: 48, color: "var(--color-destructive)" }}>{error || "Job not found."}</p>
      ) : (
        <>
          <div className="micro" style={{ marginTop: 28 }}>
            {job.category} · {expired ? "expired" : job.status}
            {isOwner ? " · your post" : ""}
            {isAssignee ? " · assigned to you" : ""}
          </div>
          <h1 className="dash-title" style={{ marginTop: 10 }}>
            {job.title}
          </h1>
          <p className="meta" style={{ marginTop: 12 }}>
            Posted by {names[job.clientId] ?? "…"}
            {job.freelancerId ? ` · Hired ${names[job.freelancerId] ?? "…"}` : ""}
          </p>
          <p className="meta" style={{ marginTop: 8 }}>
            Budget {money(job.budget)}
            {job.city ? ` · ${job.city}` : ""}
            {job.eventDate ? ` · ${job.eventDate}` : ""}
            {job.duration ? ` · ${job.duration}` : ""}
            {job.expiresAt ? ` · open until ${new Date(job.expiresAt).toLocaleString("en-IN")}` : ""}
          </p>
          {job.imageUrls && job.imageUrls.length > 0 ? (
            <div style={{ display: "grid", gap: 12, marginTop: 28 }}>
              {job.imageUrls.map((url) => (
                <img key={url} src={url} alt="" style={{ width: "100%", height: "auto" }} />
              ))}
            </div>
          ) : null}
          <p style={{ marginTop: 28, fontSize: 16, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{job.description}</p>
          {expired ? (
            <p className="meta" style={{ marginTop: 16 }}>
              This brief reached its close time.
            </p>
          ) : null}

          {hired && agreed ? (
            <p style={{ marginTop: 20, fontSize: 16, lineHeight: 1.6, maxWidth: "46ch" }}>
              Agreed price {money(agreed.proposedPrice)}. You pay each other directly. PhotoGigs does not take the payment.
            </p>
          ) : null}

          {isOwner && job.status !== "closed" ? (
            <div style={{ marginTop: 24 }}>
              <button
                type="button"
                className="btn-dark"
                disabled={actionBusy === "close"}
                onClick={() => void closeJob()}
                style={{ opacity: actionBusy === "close" ? 0.7 : 1 }}
              >
                {actionBusy === "close" ? "Saving…" : job.status === "assigned" ? "Mark complete" : "Close job"}
              </button>
              {job.status === "assigned" ? (
                <p className="meta" style={{ marginTop: 10, maxWidth: "46ch" }}>
                  Mark it complete once the work is done and you have paid. Reviews open after that.
                </p>
              ) : null}
            </div>
          ) : null}

          {msg ? <p style={{ marginTop: 20, fontSize: 14, color: "var(--color-soft)" }}>{msg}</p> : null}

          {canApply && !myProposal ? (
            <section id="proposal" style={{ marginTop: 56, paddingTop: 32, borderTop: "1px solid var(--color-line)", scrollMarginTop: 72 }}>
              <h2 style={{ fontSize: "1.75rem" }}>Submit a proposal</h2>
              <p className="meta" style={{ marginTop: 8 }}>
                Short note + your rate
              </p>
              <form onSubmit={onProposal} style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 16, maxWidth: 560 }}>
                <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <span className="meta">Cover letter</span>
                  <textarea
                    className="input-field"
                    placeholder="Why you're right for this job…"
                    maxLength={2000}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    style={{ minHeight: 120, width: "100%" }}
                    required
                    aria-label="Cover letter"
                  />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <span className="meta">Proposed price (INR)</span>
                  <input
                    className="input-field"
                    type="number"
                    min={1}
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(e.target.value)}
                    placeholder="e.g. 25000"
                    required
                    aria-label="Proposed price in INR"
                  />
                </label>
                <button type="submit" className="btn-dark" disabled={submitting} style={{ alignSelf: "flex-start", opacity: submitting ? 0.7 : 1 }}>
                  {submitting ? "Sending…" : "Send proposal"}
                </button>
              </form>
            </section>
          ) : null}

          {myProposal ? (
            <section style={{ marginTop: 40, paddingTop: 32, borderTop: "1px solid var(--color-line)" }}>
              <h2 style={{ fontSize: "1.5rem" }}>Your proposal</h2>
              <p className="meta" style={{ marginTop: 8 }}>
                {money(myProposal.proposedPrice)} · {myProposal.status}
              </p>
              <p style={{ marginTop: 12, whiteSpace: "pre-wrap" }}>{myProposal.coverLetter}</p>
              {myProposal.status === "pending" ? (
                <button
                  type="button"
                  className="btn-dark"
                  style={{ marginTop: 16 }}
                  disabled={!!actionBusy}
                  onClick={() => void withdraw(myProposal._id)}
                >
                  Withdraw
                </button>
              ) : null}
            </section>
          ) : null}

          {isOwner ? (
            <section style={{ marginTop: 56, paddingTop: 32, borderTop: "1px solid var(--color-line)" }}>
              <h2 style={{ fontSize: "1.75rem" }}>Proposals</h2>
              <p className="meta" style={{ marginTop: 8 }}>
                {proposals.length === 0 ? "No proposals yet." : `${proposals.length} application${proposals.length === 1 ? "" : "s"}`}
              </p>
              <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                {proposals.map((p) => (
                  <div
                    key={p._id}
                    style={{
                      padding: "16px 0",
                      borderBottom: "1px solid var(--color-line)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <strong>
                        {names[p.freelancerId] ?? "Talent"} · {money(p.proposedPrice)}
                      </strong>
                      <span className="meta">{p.status}</span>
                    </div>
                    <p style={{ whiteSpace: "pre-wrap", fontSize: 15, lineHeight: 1.6 }}>{p.coverLetter}</p>
                    <Link href={`/talent/${p.freelancerId}`} className="meta">
                      View talent
                    </Link>
                    {p.status === "pending" && job.status === "open" ? (
                      <div style={{ display: "flex", gap: 10 }}>
                        <button
                          type="button"
                          className="btn-join"
                          disabled={!!actionBusy}
                          onClick={() => void accept(p._id)}
                        >
                          {actionBusy === p._id ? "…" : "Accept & assign"}
                        </button>
                        <button
                          type="button"
                          className="btn-dark"
                          disabled={!!actionBusy}
                          onClick={() => void reject(p._id)}
                        >
                          Reject
                        </button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {user && canNote ? <JobThread jobId={job._id} userId={user.id} /> : null}
          {user && job.status === "closed" && hired && reviewSubject ? (
            <JobReviewForm jobId={job._id} subjectId={reviewSubject} />
          ) : null}
          {isAssignee && job.status === "assigned" ? (
            <p className="meta" style={{ marginTop: 40 }}>
              When the client marks the job complete, you can review them.
            </p>
          ) : null}

          <BidBar label={hired && agreed ? "Agreed price" : "Budget"} amount={hired && agreed ? agreed.proposedPrice : job.budget}>
            {canApply && !myProposal ? (
              <a href="#proposal" className="btn-dark">
                Send proposal
              </a>
            ) : isOwner && job.status === "open" ? (
              <span className="meta">
                {proposals.length} proposal{proposals.length === 1 ? "" : "s"}
              </span>
            ) : null}
          </BidBar>
        </>
      )}
    </div>
  );
}
