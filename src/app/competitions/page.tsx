import Link from "next/link";
import { desc } from "drizzle-orm";
import { ArrowRight, ArrowUpRight, CalendarDays, Camera, Trophy } from "lucide-react";
import { db } from "@/db";
import { competitions } from "@/db/schema";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { formatINR, formatDeadline, formatPrizes, type Competition } from "@/data/competitions";

export const revalidate = 0;

export default async function CompetitionsPage() {
  let allCompetitions: Competition[] = [];
  try {
    allCompetitions = await db.select().from(competitions).orderBy(desc(competitions.id));
  } catch (error) {
    console.error("Database connection error on competitions page:", error);
  }

  const featured = allCompetitions.find((item) => item.featured) || allCompetitions[0] || null;
  const rest = featured ? allCompetitions.filter((item) => item.id !== featured.id) : allCompetitions;
  const totalPrizePool = allCompetitions.reduce((sum, item) => sum + item.prizeINR, 0);
  const openCount = allCompetitions.filter((item) => item.status === "open").length;
  const upcomingCount = allCompetitions.filter((item) => item.status === "upcoming").length;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f1f3f0]">
      <Header season={featured?.season}/>
      <main id="main-content" className="mx-auto max-w-[1380px] px-5 pb-20 pt-10 sm:px-8 lg:pt-14 xl:px-12">
        <section className="grid gap-8 border-b border-[#dfe5df] pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#5e8b73]">PhotoGigs · The creative index</p>
            <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.8rem,6vw,5.5rem)] font-medium leading-[.98] tracking-[-.07em] text-[#171d19]">A challenge for every <span className="font-serif italic text-[#367b65]">point of view.</span></h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[#737d75] sm:text-base">Explore creative briefs, put your perspective out there and discover what the PhotoGigs community is making.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[{label:"Prize pool",value:formatINR(totalPrizePool)},{label:"Open now",value:String(openCount).padStart(2,"0")},{label:"Upcoming",value:String(upcomingCount).padStart(2,"0")}].map((item)=><div key={item.label} className="min-w-0 rounded-[20px] border border-[#e5e9e4] bg-white p-3 shadow-[0_8px_30px_rgba(24,39,30,.04)] sm:min-w-[112px] sm:p-4"><p className="text-[9px] font-semibold uppercase tracking-[.12em] text-[#89928b]">{item.label}</p><p className="mt-2 truncate text-lg font-bold tracking-tight text-[#202a23] sm:text-xl">{item.value}</p></div>)}
          </div>
        </section>

        {featured ? (
          <section className="py-10 sm:py-14">
            <div className="mb-5 flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#758078]">Featured challenge</p><span className="rounded-full bg-[#e6f1e9] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#36745c]">Selected for you</span></div>
            <Link href={`/competitions/${featured.slug}`} className="group grid overflow-hidden rounded-[30px] border border-[#e3e8e3] bg-white shadow-[0_15px_50px_rgba(25,40,32,.07)] transition hover:-translate-y-1 hover:shadow-[0_22px_65px_rgba(25,40,32,.11)] lg:grid-cols-[1.05fr_.95fr]">
              <div className="relative min-h-[280px] bg-[#dce8e0] sm:min-h-[390px]"><img src={featured.heroPosterUrl || "/hero-default.jpg"} alt={featured.title} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.025]"/><div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent"/></div>
              <div className="flex flex-col justify-between p-6 sm:p-9 lg:p-10">
                <div><div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.16em] text-[#5b8c72]"><Camera className="size-3.5"/> Season {featured.season} · {featured.status}</div><h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-.05em] text-[#1b241e] sm:text-4xl">{featured.title}</h2><p className="mt-3 text-sm leading-6 text-[#778078]">{featured.subtitle}</p><p className="mt-5 line-clamp-3 text-sm leading-7 text-[#657168]">{featured.description}</p></div>
                <div className="mt-8 flex flex-wrap items-end justify-between gap-5 border-t border-[#edf0ed] pt-5"><div className="flex gap-7"><div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#8a948c]">Prize pool</p><p className="mt-1 text-lg font-bold text-[#255b48]">{formatPrizes(featured)}</p></div><div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#8a948c]">Entry</p><p className="mt-1 text-lg font-bold text-[#202a23]">{formatINR(featured.entryFeeINR)}</p></div><div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#8a948c]">Deadline</p><p className="mt-1 text-sm font-bold text-[#202a23]">{formatDeadline(featured.deadline)}</p></div></div><span className="grid size-11 place-items-center rounded-full bg-[#111713] text-white transition group-hover:rotate-45"><ArrowUpRight className="size-5"/></span></div>
              </div>
            </Link>
          </section>
        ) : (
          <section className="my-10 rounded-[28px] border border-[#e4e9e4] bg-white px-6 py-16 text-center shadow-sm sm:py-20"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#eaf3ed] text-[#367b65]"><Trophy className="size-6"/></span><h2 className="mt-5 text-2xl font-semibold tracking-tight text-[#1d2821]">The next challenge is taking shape.</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7b857d]">There are no active competitions just yet. Follow PhotoGigs to hear when a new brief goes live.</p></section>
        )}

        {rest.length > 0 && <section className="pt-4"><div className="mb-6 flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#668c76]">Explore the archive</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#1c261f] sm:text-3xl">More from the community</h2></div><span className="text-xs text-[#89928b]">{rest.length} {rest.length === 1 ? "challenge" : "challenges"}</span></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rest.map((item)=><Link key={item.id} href={`/competitions/${item.slug}`} className="group overflow-hidden rounded-[24px] border border-[#e4e9e4] bg-white shadow-[0_8px_30px_rgba(24,39,30,.04)] transition hover:-translate-y-1 hover:shadow-lg"><div className="relative aspect-[1.5/1] overflow-hidden bg-[#e4ebe5]"><img src={item.heroPosterUrl || "/hero-default.jpg"} alt={item.title} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"/><span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#315f4b] backdrop-blur">{item.status}</span></div><div className="p-5"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#78927f]">Season {item.season}</p><h3 className="mt-2 text-lg font-semibold tracking-tight text-[#202a23]">{item.title}</h3><p className="mt-1 line-clamp-2 text-xs leading-5 text-[#7b857d]">{item.subtitle}</p><div className="mt-5 flex items-center justify-between border-t border-[#edf0ed] pt-4"><span className="text-sm font-bold text-[#285c49]">{formatPrizes(item)}</span><span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#59665d]">View brief <ArrowRight className="size-3.5 transition group-hover:translate-x-1"/></span></div></div></Link>)}</div></section>}
      </main>
      <Footer season={featured?.season}/>
    </div>
  );
}
