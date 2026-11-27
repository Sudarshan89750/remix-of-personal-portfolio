import type { ReactNode } from "react";

/** The one element that stays on screen while a brief is written or read: the price, and its action. */
export function BidBar({ label, amount, children }: { label: string; amount: number | null; children?: ReactNode }) {
  return (
    <div className="bid-bar" role="region" aria-label={label}>
      <div>
        <span className="micro">{label}</span>
        <strong className="bid-amount">{amount ? `₹${amount.toLocaleString("en-IN")}` : "Not set"}</strong>
      </div>
      {children}
    </div>
  );
}
