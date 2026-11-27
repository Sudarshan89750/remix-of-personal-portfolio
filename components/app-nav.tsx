"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  SquaresFour,
  Briefcase,
  UsersThree,
  Bank,
  Plus,
  Bell,
  GearSix,
  SignOut,
  ShieldCheck,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { notificationsApi } from "@/lib/api";
import { setMode, type HourMode } from "@/lib/mode";
import { useHourMode } from "@/lib/use-hour-mode";
import { initials } from "@/lib/types";
import { GooeySearch } from "@/components/gooey-search";

const RAIL = [
  { href: "/dashboard", label: "Overview", Icon: SquaresFour },
  { href: "/work", label: "Work", Icon: Briefcase },
  { href: "/talent", label: "Talent", Icon: UsersThree },
  { href: "/loans", label: "Loans", Icon: Bank },
] as const;

const TABS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/work", label: "Work" },
  { href: "/talent", label: "Talent" },
  { href: "/loans", label: "Loans" },
  { href: "/profile", label: "Profile" },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const mode = useHourMode();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    notificationsApi.unreadCount().then(setUnread).catch(() => setUnread(0));
  }, [user, pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/search");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const avatar = user
    ? initials({ first_name: user.first_name, last_name: user.last_name })
    : "PG";

  return (
    <div className="app-shell">
      <aside className="app-rail" aria-label="Primary">
        <Link href="/work" className="app-rail-logo" aria-label="PhotoGigs">
          P
        </Link>

        <nav className="app-rail-nav">
          {(user?.role === "admin"
            ? [...RAIL, { href: "/admin", label: "Admin", Icon: ShieldCheck }]
            : [...RAIL]
          ).map(({ href, label, Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                className={`app-rail-btn${active ? " active" : ""}`}
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} weight={active ? "fill" : "regular"} />
                <span className="app-rail-label">{label}</span>
              </Link>
            );
          })}
        </nav>

        <Link
          href="/work/new"
          className="app-rail-btn app-rail-add"
          title="Post work"
          aria-label="Post work"
        >
          <Plus size={18} weight="bold" />
        </Link>
      </aside>

      <div className="app-stage">
        <header className="app-top">
          <Link href="/work" className="app-top-logo" aria-label="PhotoGigs home">
            P
          </Link>
          <nav className="app-tabs" aria-label="Sections">
            {TABS.map(({ href, label }) => {
              const active = isActive(pathname, href);
              return (
                <Link key={href} href={href} className={`app-tab${active ? " active" : ""}`}>
                  {label}
                </Link>
              );
            })}
            {user?.role === "admin" ? (
              <Link
                href="/admin"
                className={`app-tab${isActive(pathname, "/admin") ? " active" : ""}`}
              >
                Admin
              </Link>
            ) : null}
          </nav>

          <div className="app-top-right">
            <GooeySearch />

            <div className="app-mode" role="group" aria-label="Mode">
              {(["talent", "business"] as HourMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`app-mode-btn${mode === m ? " active" : ""}`}
                  onClick={() => setMode(m)}
                >
                  {m === "talent" ? "Talent" : "Business"}
                </button>
              ))}
            </div>

            <Link href="/work/new" className="app-import">
              Post
            </Link>

            <Link
              href="/notifications"
              className="app-icon-btn"
              aria-label={unread ? `${unread} notifications` : "Notifications"}
            >
              <Bell size={16} />
              {unread > 0 ? <span className="app-badge">{unread > 9 ? "9+" : unread}</span> : null}
            </Link>

            <Link href="/subscription" className="app-icon-btn" aria-label="Subscription">
              <GearSix size={16} />
            </Link>

            <Link href="/profile" className="app-avatar" title="Profile">
              {user?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatar_url} alt={`${user.first_name} profile photo`} />
              ) : (
                <span>{avatar}</span>
              )}
            </Link>

            <button
              type="button"
              className="app-icon-btn"
              aria-label="Sign out"
              onClick={async () => {
                await logout();
                router.replace("/");
              }}
            >
              <SignOut size={16} />
            </button>
          </div>
        </header>

        <div className="app-main">{children}</div>
      </div>
    </div>
  );
}
