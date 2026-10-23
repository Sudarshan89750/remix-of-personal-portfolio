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
  ArrowLeft,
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
          OPS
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
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} weight={active ? "fill" : "regular"} />
              </Link>
            );
          })}
        </nav>
        <Link href="/dashboard" className="admin-rail-btn" title="Exit to app" aria-label="Exit to app">
          <ArrowLeft size={18} />
        </Link>
      </aside>

      <div className="admin-stage">
        <header className="admin-top">
          <div className="admin-brand">
            <span className="logo">PhotoGigs</span>
            <span className="micro">Operations</span>
          </div>
          <nav className="admin-tabs" aria-label="Admin sections">
            {ADMIN_TABS.map(({ id, label }) => {
              const href = id === "network" ? "/admin" : `/admin?tab=${id}`;
              const active = tab === id || (id === "network" && !search.get("tab"));
              return (
                <Link key={id} href={href} className={`admin-tab${active ? " active" : ""}`}>
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="admin-top-right">
            <span className="micro">System healthy</span>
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
