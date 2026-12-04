"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Camera, LayoutDashboard, Trophy, Users, Search, Bell, ChevronDown, BriefcaseBusiness, UserRound, ShieldAlert } from "lucide-react";
import { LogoutButton } from "@/components/layout/admin-logout";

const navItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Competitions", href: "/admin/competitions", icon: Award },
  { label: "Winners", href: "/admin/winners", icon: Trophy },
  { label: "Registrations", href: "/admin/registrations", icon: Users },
  { label: "Creative jobs", href: "/admin/jobs", icon: BriefcaseBusiness },
  { label: "Creators", href: "/admin/creators", icon: UserRound },
  { label: "Moderation", href: "/admin/reports", icon: ShieldAlert },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div id="admin-app" className="min-h-screen">
      <header className="admin-topbar sticky top-0 z-40">
        <div className="mx-auto flex max-w-[1500px] items-center gap-5 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/admin" className="flex shrink-0 items-center gap-2.5" aria-label="PhotoGigs admin home">
            <span className="grid size-9 place-items-center rounded-full bg-[#101512] text-white"><Camera className="size-4" /></span>
            <span className="text-sm font-bold tracking-tight">PhotoGigs <span className="font-normal text-muted-foreground">Studio</span></span>
          </Link>

          <nav className="admin-nav hidden min-w-0 flex-1 items-center justify-center gap-1 md:flex" aria-label="Admin navigation">
            {navItems.map(({ label, href, icon: Icon }) => {
              const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined} className="admin-navlink">
                  <Icon className="size-3.5" />{label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <button type="button" aria-label="Search" className="grid size-9 place-items-center rounded-full text-muted-foreground transition hover:bg-surface-alt"><Search className="size-4" /></button>
            <button type="button" aria-label="Notifications" className="relative grid size-9 place-items-center rounded-full text-muted-foreground transition hover:bg-surface-alt"><Bell className="size-4" /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#62b58b]" /></button>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="grid size-8 place-items-center rounded-full bg-[#dcebe3] text-[10px] font-bold text-[#245c4c]">PG</span>
              <span className="hidden text-left lg:block"><span className="block text-xs font-semibold">Administrator</span><span className="block text-[10px] text-muted-foreground">PhotoGigs team</span></span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </div>
            <div className="hidden sm:block"><LogoutButton /></div>
          </div>
        </div>
        <nav className="admin-nav flex gap-1 overflow-x-auto border-t border-border/70 px-3 py-2 md:hidden" aria-label="Mobile admin navigation">
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return <Link key={href} href={href} aria-current={active ? "page" : undefined} className="admin-navlink"><Icon className="size-3.5" />{label}</Link>;
          })}
          <span className="ml-auto shrink-0 self-center px-2 text-xs"><LogoutButton /></span>
        </nav>
      </header>

      <main className="admin-content mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        {children}
      </main>
    </div>
  );
}
