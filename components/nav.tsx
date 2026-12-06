"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth-context";
import { openJoinModal } from "@/lib/join";

const MARKETING_LINKS = [
  { href: "/browse", label: "Find Work" },
  { href: "/#talent", label: "For Creators" },
  { href: "/#business", label: "For Business" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuId = useId();
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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
    <header className={`nav nav-rf ${scrolled ? "scrolled" : ""}`}>
      <Link href="/" className="rf-brand" aria-label="PhotoGigs Home">
        <span className="rf-mark" aria-hidden="true" />
        <span className="rf-brand-text">PhotoGigs</span>
      </Link>

      <nav className="nav-center rf-nav-center" aria-label="Primary">
        {MARKETING_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="rf-nav-link">
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="nav-right rf-nav-right">
        {user ? (
          <>
            <Link href="/dashboard" className="rf-nav-link nav-desktop-cta">
              Dashboard
            </Link>
            <button type="button" className="rf-nav-link nav-desktop-cta" onClick={() => logout()}>
              Sign out
            </button>
            <Link href="/profile" className="rf-btn-outline nav-desktop-cta">
              Profile
            </Link>
          </>
        ) : (
          <>
            <Link href="/login" className="rf-nav-link nav-desktop-cta">
              Sign in
            </Link>
            <button
              type="button"
              className="rf-btn-outline nav-desktop-cta"
              id="openJoin"
              onClick={openJoinModal}
            >
              Join — it&apos;s free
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
        <div className="nav-mobile-panel" id={menuId}>
          {MARKETING_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="rf-nav-link">
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/profile">Profile</Link>
              <button type="button" onClick={() => logout()}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Sign in</Link>
              <button type="button" onClick={openJoinModal}>
                Join — it&apos;s free
              </button>
            </>
          )}
        </div>
      ) : null}
    </header>
  );
}
