"use client";

import { ReactNode, Suspense } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { AppNav } from "@/components/app-nav";
import { AdminShell } from "@/components/admin-shell";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";

const APP_PREFIXES = [
  "/dashboard",
  "/work",
  "/talent",
  "/search",
  "/notifications",
  "/subscription",
  "/admin",
  "/profile",
  "/loans",
];

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const inApp =
    !!user && APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isAdminOps = inApp && user?.role === "admin" && pathname.startsWith("/admin");

  if (isAdminOps) {
    return (
      <Suspense fallback={<div className="admin-shell" style={{ minHeight: "60vh" }} />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    );
  }

  if (inApp) {
    return <AppNav>{children}</AppNav>;
  }

  return (
    <>
      <Nav />
      <main>{children}</main>
      <Footer />
    </>
  );
}
