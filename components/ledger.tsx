"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function Count({ value }: { value: number }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(value);
      return;
    }
    const start = performance.now();
    const duration = 260;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(value * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span className="ledger-count">{shown.toLocaleString("en-IN")}</span>;
}

const TICKET = new Set([
  "open",
  "pending",
  "new",
  "assigned",
  "accepted",
  "read",
  "closed",
  "rejected",
  "withdrawn",
  "blocked",
]);

export function Ticket({ status }: { status: string }) {
  const key = status.toLowerCase();
  const tone = TICKET.has(key) ? key : "plain";
  return <span className={`ticket ticket-${tone}`}>{status}</span>;
}

export function EmptyPlate({
  title,
  detail,
  href,
  action,
}: {
  title: string;
  detail: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="empty-plate">
      <p className="empty-plate-title">{title.replace(/\.$/, "")}</p>
      <p className="empty-plate-detail">{detail}</p>
      {href && action ? (
        <Link href={href} className="btn-join">
          {action}
        </Link>
      ) : null}
    </div>
  );
}

export function LedgerSkeleton({ rows = 4, framed = true }: { rows?: number; framed?: boolean }) {
  const body = (
    <>
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="dash-list-row" aria-hidden>
          <div>
            <div className="ledger-skel" style={{ width: "46%" }} />
            <div className="ledger-skel ledger-skel-meta" />
          </div>
          <div className="ledger-skel" style={{ width: 72 }} />
          <div className="ledger-skel" style={{ width: 64, height: 28 }} />
        </div>
      ))}
    </>
  );
  if (!framed) {
    return (
      <div aria-busy="true" aria-live="polite">
        {body}
      </div>
    );
  }
  return (
    <div className="dash-board" aria-busy="true" aria-live="polite">
      {body}
    </div>
  );
}
