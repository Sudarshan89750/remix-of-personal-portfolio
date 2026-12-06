"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppNav } from "@/components/app-nav";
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
  const isAppPath = APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  /* Same index.html chrome for talent, client, and admin workspaces */
  if (isAppPath) {
    return <AppNav>{children}</AppNav>;
  }

  /* Landing + auth screens own their chrome */
  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/verify"
  ) {
    return <>{children}</>;
  }

  return (
    <>
      <Nav />
      <main>{children}</main>
      <Footer />
    </>
  );
}
