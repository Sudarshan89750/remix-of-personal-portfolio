"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth-context";
import { openJoinModal } from "@/lib/join";

const MARKETING_LINKS = [
  { href: "/work", label: "Find Work" },
  { href: "/#talent", label: "For Talent" },
  { href: "/#business", label: "For Business" },
  { href: "/about", label: "About" },
];

export function Nav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuId = useId();
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 35);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header
      className={`nav ${scrolled ? "scrolled" : ""}`}
      style={{
        height: 76,
        padding: "0 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid var(--color-line)",
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: scrolled ? "rgba(243,240,233,.82)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(16px)" : "none",
        transition: "background .4s ease, backdrop-filter .4s ease",
      }}
    >
      <Link href="/" className="logo" aria-label="PhotoGigs Home">
        Photo<em>Gigs</em>
      </Link>

      <nav className="nav-center" style={{ display: "flex", alignItems: "center", gap: 30 }}>
        {MARKETING_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="nav-link">
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="nav-right" style={{ display: "flex", alignItems: "center", gap: 30 }}>
        {user ? (
          <>
            <Link href="/dashboard" className="nav-link nav-desktop-cta">
              Dashboard
            </Link>
            <button type="button" className="sign-in btn-signin nav-desktop-cta" onClick={() => logout()}>
              Sign out
            </button>
            <Link href="/profile" className="join-button btn-join nav-desktop-cta">
              Profile
            </Link>
          </>
        ) : (
          <>
            <Link href="/login" className="sign-in btn-signin nav-desktop-cta">
              Sign in
            </Link>
            <button type="button" className="join-button btn-join nav-desktop-cta" id="openJoin" onClick={openJoinModal}>
              Join PhotoGigs
            </button>
          </>
        )}

        <button
          ref={menuBtnRef}
          type="button"
          className="nav-menu-toggle"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls={menuId}
        >
          {mobileOpen ? <X size={22} /> : <List size={22} />}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id={menuId}
          className="nav-mobile-panel"
          role="navigation"
          aria-label="Mobile"
        >
          {MARKETING_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link" style={{ fontSize: 14, minHeight: 44, display: "flex", alignItems: "center" }}>
              {link.label}
            </Link>
          ))}
          {user ? (
            <Link href="/dashboard" className="nav-link" style={{ fontSize: 14, minHeight: 44, display: "flex", alignItems: "center" }}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="nav-link" style={{ fontSize: 14, minHeight: 44, display: "flex", alignItems: "center" }}>
                Sign in
              </Link>
              <button type="button" className="join-button btn-join" onClick={openJoinModal}>
                Join PhotoGigs
              </button>
            </>
          )}
        </div>
      ) : null}
    </header>
  );
}
