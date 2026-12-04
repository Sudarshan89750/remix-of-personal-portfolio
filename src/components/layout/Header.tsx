"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Camera, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brand } from "@/data/brand";
import { cn } from "@/lib/utils";

const links = [
  { name: "Discover", href: "/competitions" },
  { name: "How it works", href: "/#how-it-works" },
  { name: "Scoring", href: "/#scoring" },
];

export function Header({ season }: { season?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => href === "/competitions" ? pathname.startsWith(href) : href.startsWith("/#") && pathname === "/";

  return (
    <header className="site-header sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div className="site-header-inner mx-auto flex max-w-[1380px] items-center justify-between gap-4 rounded-full border border-white/80 bg-white/90 px-4 py-2.5 shadow-[0_8px_35px_rgba(25,40,32,.07)] backdrop-blur-xl sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="PhotoGigs home">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#111713] text-white"><Camera className="size-[17px]" /></span>
          <span className="text-[15px] font-bold tracking-[-.04em] text-[#171d19]">PhotoGigs<span className="text-[#39836b]">.</span></span>
          {season ? <span className="hidden rounded-full bg-[#eaf3ed] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.12em] text-[#34745d] sm:inline-flex">Season {season}</span> : null}
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {links.map((link) => <Link key={link.name} href={link.href} className={cn("rounded-full px-4 py-2 text-[12px] font-semibold transition-colors", active(link.href) ? "bg-[#f0f3f0] text-[#1c4d3f]" : "text-[#6e7771] hover:bg-[#f5f6f4] hover:text-[#17221b]")}>{link.name}</Link>)}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/#register" className="px-2 py-2 text-[12px] font-semibold text-[#58635c] hover:text-[#174f45]">Join as creator</Link>
          <Link href="/#register" className="inline-flex items-center gap-2 rounded-full bg-[#101512] px-4 py-2.5 text-[11px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#234b3d]">Get started <ArrowUpRight className="size-3.5" /></Link>
        </div>

        <button type="button" onClick={() => setOpen(!open)} className="grid size-10 place-items-center rounded-full bg-[#f2f4f1] text-[#18231d] md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>{open ? <X className="size-4"/> : <Menu className="size-4"/>}</button>
      </div>
      {open && <div className="mx-auto mt-2 max-w-[1380px] rounded-3xl border border-[#e5e9e4] bg-white p-4 shadow-xl md:hidden"><nav className="flex flex-col gap-1">{links.map((link) => <Link key={link.name} href={link.href} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 text-sm font-semibold text-[#27332b] hover:bg-[#f3f5f2]">{link.name}</Link>)}</nav><Link href="/#register" onClick={() => setOpen(false)} className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#101512] px-4 py-3 text-sm font-bold text-white">Get started <ArrowUpRight className="size-4"/></Link></div>}
    </header>
  );
}
