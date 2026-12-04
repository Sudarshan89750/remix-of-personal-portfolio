import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowUpRight, BriefcaseBusiness, MapPin, Clock3 } from "lucide-react";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 0;

const money = (n?: number | null) => n == null ? "Budget open" : "₹" + n.toLocaleString("en-IN");

export default async function JobsPage() {
  let listings: (typeof jobs.$inferSelect)[] = [];
  try { listings = await db.select().from(jobs).where(eq(jobs.status, "open")).orderBy(desc(jobs.createdAt)).limit(60); }
  catch (error) { console.error("Could not load creative jobs", error); }
  return <div className="min-h-screen bg-[#f1f3f0]"><Header/><main id="main-content" className="mx-auto max-w-[1380px] px-5 pb-24 pt-12 sm:px-8 lg:pt-16 xl:px-12">
    <div className="grid gap-8 border-b border-[#dfe5df] pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
      <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#5e8b73]">The creative job board</p><h1 className="mt-4 max-w-3xl text-[clamp(3rem,6vw,5.6rem)] font-medium leading-[.98] tracking-[-.075em] text-[#171d19]">Good work finds <span className="font-serif italic text-[#367b65]">good people.</span></h1><p className="mt-5 max-w-xl text-sm leading-7 text-[#737d75] sm:text-base">Real briefs for photographers, filmmakers, editors and visual storytellers. Find your next collaboration.</p></div>
      <Link href="/workspace" className="inline-flex w-fit items-center gap-2 rounded-full bg-[#111713] px-5 py-3 text-xs font-bold text-white">Post a creative brief <ArrowUpRight className="size-4"/></Link>
    </div>
    <div className="mt-9 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#7c897f]">Open opportunities</p><h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#1c261f]">Latest briefs</h2></div><span className="text-xs text-[#89928b]">{listings.length} open</span></div>
    {listings.length ? <div className="mt-5 grid gap-3">{listings.map(job=><article key={job.id} className="rounded-[24px] border border-[#e4e9e4] bg-white p-5 shadow-[0_8px_30px_rgba(24,39,30,.035)] transition hover:-translate-y-0.5 hover:shadow-lg sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[.13em] text-[#648a73]"><span>{job.category}</span><span className="size-1 rounded-full bg-[#b9c4ba]"/><span>{job.workMode || "Remote"}</span></div><h3 className="mt-3 text-xl font-semibold tracking-tight text-[#1c261f]">{job.title}</h3><p className="mt-2 max-w-3xl text-sm leading-6 text-[#778078]">{job.description}</p><div className="mt-4 flex flex-wrap gap-2">{((job.skills as string[] | null) || []).map(skill=><span key={skill} className="rounded-full bg-[#f1f4f0] px-3 py-1.5 text-[10px] font-semibold text-[#627066]">{skill}</span>)}</div></div><div className="shrink-0 sm:text-right"><p className="text-lg font-bold tracking-tight text-[#285c49]">{money(job.budgetMinINR)}{job.budgetMaxINR ? " – "+money(job.budgetMaxINR) : ""}</p><p className="mt-1 text-[10px] text-[#89928b]">{job.budgetType === "fixed" ? "Fixed project" : "Flexible budget"}</p></div></div><div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0ed] pt-4 text-[11px] text-[#89928b]"><span className="flex items-center gap-1.5"><MapPin className="size-3.5"/>{job.location || "Location flexible"}</span><span className="flex items-center gap-1.5"><Clock3 className="size-3.5"/>Posted {job.createdAt.toLocaleDateString("en-IN")}</span></div></article>)}</div> : <section className="mt-6 rounded-[28px] border border-[#e4e9e4] bg-white px-6 py-16 text-center shadow-sm sm:py-20"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#eaf3ed] text-[#367b65]"><BriefcaseBusiness className="size-6"/></span><h2 className="mt-5 text-2xl font-semibold tracking-tight text-[#1d2821]">The next brief could be yours.</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7b857d]">No open jobs have been posted yet. Check back soon or start by setting up your creator workspace.</p><Link href="/workspace" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#174f45] px-5 py-3 text-xs font-bold text-white">Explore your workspace <ArrowUpRight className="size-4"/></Link></section>}
  </main><Footer/></div>;
}
