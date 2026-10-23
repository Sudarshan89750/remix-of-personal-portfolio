"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChartLine,
  UsersThree,
  Buildings,
  CalendarBlank,
  CurrencyInr,
  ShieldCheck,
  SignOut,
} from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth-context";

const ADMIN_TABS = [
  { id: "network", label: "Network", Icon: ChartLine },
  { id: "talent", label: "Talent", Icon: UsersThree },
  { id: "business", label: "Business", Icon: Buildings },
  { id: "bookings", label: "Bookings", Icon: CalendarBlank },
  { id: "payments", label: "Payments", Icon: CurrencyInr },
  { id: "trust", label: "Trust", Icon: ShieldCheck },
] as const;

export type AdminTabId = (typeof ADMIN_TABS)[number]["id"];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const search = useSearchParams();
  const { logout } = useAuth();
  const tab = (search.get("tab") as AdminTabId | null) ?? "network";

  return (
    <div className="admin-shell">
      <aside className="admin-rail" aria-label="Admin">
        <Link href="/admin" className="admin-rail-logo" aria-label="Operations">
          Pg
        </Link>
        <nav className="admin-rail-nav">
          {ADMIN_TABS.map(({ id, label, Icon }) => {
            const href = id === "network" ? "/admin" : `/admin?tab=${id}`;
            const active = tab === id || (id === "network" && !search.get("tab"));
            return (
              <Link
                key={id}
                href={href}
                className={`admin-rail-btn${active ? " active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} weight={active ? "fill" : "regular"} />
                <span className="admin-rail-label">{label}</span>
              </Link>
            );
          })}
        </nav>
        <Link href="/dashboard" className="admin-rail-back">
          Back to the desk
        </Link>
      </aside>

      <div className="admin-stage">
        <header className="admin-top">
          <p className="micro">Operations</p>
          <div className="admin-top-right">
          <Link href="/dashboard" className="admin-top-back">
            Desk
          </Link>
          <button
            type="button"
            className="admin-exit"
            onClick={async () => {
              await logout();
              router.replace("/");
            }}
          >
            <SignOut size={14} /> Sign out
          </button>
          </div>
        </header>
        <div className="admin-main" data-path={pathname}>
          {children}
        </div>
      </div>
    </div>
  );
}

export { ADMIN_TABS };
