"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { notificationsApi, ApiError } from "@/lib/api";
import type { Notification } from "@/lib/types";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Spinner } from "@/components/ui";
import { EmptyPlate, LedgerSkeleton, Ticket } from "@/components/ledger";

function hrefFor(n: Notification): string | null {
  if (!n.referenceId) return null;
  if (
    n.type === "proposal_received" ||
    n.type === "proposal_accepted" ||
    n.type === "proposal_rejected" ||
    n.type === "job_closed" ||
    n.type === "job_message" ||
    n.type === "job_invite" ||
    n.type === "job_review"
  ) {
    return `/work/${n.referenceId}`;
  }
  return null;
}

export default function NotificationsPage() {
  const { user, loading: authLoading } = useRequireAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await notificationsApi.list({ limit: 60 });
      setItems(data.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load notifications.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authLoading || !user) return;
    void load();
  }, [authLoading, user]);

  async function markAll() {
    setBusy(true);
    try {
      await notificationsApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not mark all read.");
    } finally {
      setBusy(false);
    }
  }

  async function openItem(n: Notification) {
    if (!n.isRead) {
      try {
        await notificationsApi.markRead(n._id);
        setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, isRead: true } : x)));
      } catch {
        /* non-blocking */
      }
    }
  }

  if (authLoading || !user) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spinner />
      </div>
    );
  }

  const unread = items.filter((n) => !n.isRead).length;

  return (
    <div className="app-page" style={{ maxWidth: 720 }}>
      <div className="dash-head">
        <div>
          <div className="micro">Inbox</div>
          <h1 className="dash-title">Notifications</h1>
          <p className="meta" style={{ marginTop: 8 }}>
            {unread ? `${unread} unread` : "You're all caught up"}
          </p>
        </div>
        {unread > 0 ? (
          <button type="button" className="dash-chip" disabled={busy} onClick={() => void markAll()}>
            {busy ? "…" : "Mark all read"}
          </button>
        ) : null}
      </div>

      {error ? <p style={{ marginBottom: 16, color: "var(--color-destructive)" }}>{error}</p> : null}

      {loading ? (
        <LedgerSkeleton rows={3} />
      ) : items.length === 0 ? (
        <EmptyPlate
          title="Inbox clear."
          detail="You'll see a line when someone applies, you are hired, or a job closes."
        />
      ) : (
        <div className="dash-board">
          {items.map((n) => {
            const href = hrefFor(n);
            const body = (
              <div className="dash-list-row" style={{ opacity: n.isRead ? 0.65 : 1 }}>
                <div>
                  <div className="name">{n.title}</div>
                  <div className="micro" style={{ marginTop: 4 }}>
                    {n.body}
                  </div>
                  <div className="micro" style={{ marginTop: 6 }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
                <Ticket status={n.isRead ? "Read" : "New"} />
              </div>
            );
            if (!href) {
              return (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => void openItem(n)}
                  style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: 0, padding: 0, cursor: "pointer" }}
                >
                  {body}
                </button>
              );
            }
            return (
              <Link key={n._id} href={href} onClick={() => void openItem(n)} style={{ textDecoration: "none" }}>
                {body}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
