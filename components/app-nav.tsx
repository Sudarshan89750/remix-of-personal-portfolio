"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { notificationsApi } from "@/lib/api";
import { initials } from "@/lib/types";
import { getMode, setMode, HOUR_MODE_CHANGE_EVENT, type HourMode } from "@/lib/mode";
import { WorkspaceSwitch } from "@/components/workspace-switch";
import "@/app/dashboard-shell.css";

type NavItem = { href: string; label: string; ico: string };

const TALENT_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", ico: "⌂" },
  { href: "/work", label: "Find work", ico: "⌕" },
  { href: "/talent", label: "Creators", ico: "◉" },
  { href: "/loans", label: "Loans", ico: "▣" },
  { href: "/notifications", label: "Messages", ico: "✉" },
  { href: "/profile", label: "My profile", ico: "◎" },
];

const CLIENT_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", ico: "⌂" },
  { href: "/work/new", label: "Post a job", ico: "＋" },
  { href: "/work", label: "My jobs", ico: "▤" },
  { href: "/talent", label: "Find talent", ico: "⌕" },
  { href: "/loans", label: "Loans", ico: "▣" },
  { href: "/notifications", label: "Messages", ico: "✉" },
  { href: "/profile", label: "Company profile", ico: "◎" },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", ico: "⌂" },
  { href: "/admin?tab=users", label: "Users", ico: "♙" },
  { href: "/admin?tab=moderation", label: "Job moderation", ico: "▤" },
  { href: "/admin?tab=proposals", label: "All proposals", ico: "↗" },
  { href: "/admin?tab=categories", label: "Categories", ico: "▦" },
  { href: "/admin?tab=loans", label: "Loan requests", ico: "▣" },
  { href: "/admin?tab=reports", label: "Reports", ico: "⚑" },
  { href: "/admin?tab=settings", label: "Platform settings", ico: "⚙" },
];

function isActive(pathname: string, href: string, search: string): boolean {
  if (href.startsWith("/admin")) {
    if (!pathname.startsWith("/admin")) return false;
    const want = new URL(href, "http://local").searchParams.get("tab");
    const have = new URLSearchParams(search).get("tab");
    if (!want) return !have;
    return have === want;
  }
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href === "/work/new") return pathname === "/work/new";
  if (href === "/work") return pathname === "/work" || (pathname.startsWith("/work/") && pathname !== "/work/new");
  if (href === "/loans") return pathname === "/loans" || pathname.startsWith("/loans/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuth();
  const [unread, setUnread] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setModeState] = useState<HourMode>(() => getMode());
  const [search, setSearch] = useState("");

  useEffect(() => {
    /* Wait for auth before deciding workspace — avoid demoting admin mid-load */
    if (authLoading) {
      setModeState(getMode());
      return;
    }
    const stored = getMode();
    /* Non-admins cannot stay in admin workspace */
    if (stored === "admin" && user?.role !== "admin") {
      setMode("talent");
      setModeState("talent");
      return;
    }
    /* Visiting /admin as an admin should pin the admin workspace */
    if (pathname.startsWith("/admin") && user?.role === "admin") {
      if (stored !== "admin") setMode("admin");
      setModeState("admin");
      return;
    }
    setModeState(stored);
  }, [authLoading, user, pathname]);

  useEffect(() => {
    function onModeChange() {
      setModeState(getMode());
    }
    window.addEventListener(HOUR_MODE_CHANGE_EVENT, onModeChange);
    return () => window.removeEventListener(HOUR_MODE_CHANGE_EVENT, onModeChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setSearch(window.location.search);
  }, [pathname]);

  useEffect(() => {
    if (!user) return;
    notificationsApi.unreadCount().then(setUnread).catch(() => setUnread(0));
  }, [user]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const isAdminUser = user?.role === "admin";
  const preferAdmin = isAdminUser && mode === "admin";
  const preferClient = !preferAdmin && mode === "business";
  const nav = preferAdmin ? ADMIN_NAV : preferClient ? CLIENT_NAV : TALENT_NAV;
  const avatar = user
    ? initials({ first_name: user.first_name, last_name: user.last_name })
    : "PG";
  const displayName =
    `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim() || "Account";

  const switchValue: HourMode = preferAdmin ? "admin" : preferClient ? "business" : "talent";

  function changeWorkspace(next: HourMode) {
    if (next === "admin" && !isAdminUser) return;
    setMode(next);
    setModeState(next);
    if (next === "admin") router.push("/admin");
    else if (pathname.startsWith("/admin")) router.push("/dashboard");
  }

  return (
    <div className="pg-dash">
      <div className="app">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              ☰
            </button>
            <Link href={preferAdmin ? "/admin" : "/dashboard"} className="brand">
              <div className="brandmark">P</div>
              PhotoGigs
            </Link>
          </div>
          <div className="top-actions">
            <WorkspaceSwitch
              value={switchValue}
              showAdmin={isAdminUser}
              onChange={changeWorkspace}
            />
            <Link href="/upcoming" className="btn btn-secondary btn-small">
              Help
            </Link>
            {unread > 0 ? (
              <Link href="/notifications" className="btn btn-soft btn-small">
                {unread > 9 ? "9+" : unread} new
              </Link>
            ) : null}
            <Link href="/profile" className="avatar" title={displayName}>
              {avatar}
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-small"
              aria-label="Sign out"
              onClick={async () => {
                await logout();
                router.replace("/");
              }}
            >
              Sign out
            </button>
          </div>
        </header>

        <div className="layout">
          <aside className={`sidebar${sidebarOpen ? " open" : ""}`}>
            <div className="side-label">Workspace</div>
            <nav className="nav" aria-label="Workspace">
              {nav.map((item) => (
                <Link
                  key={`${item.label}-${item.href}`}
                  href={item.href}
                  className={isActive(pathname, item.href, search) ? "active" : undefined}
                  aria-current={isActive(pathname, item.href, search) ? "page" : undefined}
                >
                  <span className="ico">{item.ico}</span>
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="side-label">Account</div>
            <nav className="nav">
              <Link href="/profile">
                <span className="ico">⚙</span>
                Settings
              </Link>
              <Link href="/upcoming">
                <span className="ico">ⓘ</span>
                Help & support
              </Link>
            </nav>
            <div className="side-bottom">
              <strong>{preferAdmin ? "Keep the marketplace healthy." : "Make your next move."}</strong>
              <p>
                {preferAdmin
                  ? "Review members, moderate briefs, and watch platform health from one desk."
                  : "Build a stronger profile, find better opportunities and grow your creative business."}
              </p>
              <Link
                href={preferAdmin ? "/admin?tab=users" : "/profile"}
                className="btn btn-soft btn-small"
              >
                {preferAdmin ? "Review members ↗" : "Complete profile ↗"}
              </Link>
            </div>
          </aside>
          <main className="main">{children}</main>
        </div>
      </div>
    </div>
  );
}
