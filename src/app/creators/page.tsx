import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { ArrowUpRight, Camera, MapPin, UserRound } from "lucide-react";
import { db } from "@/db";
import { creatorProfiles, users } from "@/db/schema";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 0;

export default async function CreatorsPage() {
  let creators: Array<{profile: typeof creatorProfiles.$inferSelect; name: string}> = [];
  try {
    const rows = await db.select({profile: creatorProfiles, firstName: users.firstName, lastName: users.lastName}).from(creatorProfiles).innerJoin(users, eq(creatorProfiles.userId, users.id)).where(eq(creatorProfiles.isPublished, true)).orderBy(desc(creatorProfiles.createdAt)).limit(60);
    creators = rows.map(row => ({profile: row.profile, name: [row.firstName,row.lastName].filter(Boolean).join(" ")}));
  } catch(error) { console.error("Could not load creator profiles", error); }
  return <div className="min-h-screen bg-[#f1f3f0]"><Header/><main id="main-content" className="mx-auto max-w-[1380px] px-5 pb-24 pt-12 sm:px-8 lg:pt-16 xl:px-12">
    <div className="flex flex-col justify-between gap-6 border-b border-[#dfe5df] pb-10 md:flex-row md:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#5e8b73]">The creative directory</p><h1 className="mt-4 max-w-3xl text-[clamp(3rem,6vw,5.6rem)] font-medium leading-[.98] tracking-[-.075em] text-[#171d19]">Meet the people <span className="font-serif italic text-[#367b65]"]>behind the frame.</span></h1><p className="mt-5 max-w-xl text-sm leading-7 text-[#737d75] sm:text-base">Discover independent photographers, filmmakers and creative specialists ready to make something meaningful.</p></div><Link href="/workspace" className="inline-flex w-fit items-center gap-2 rounded-full bg-[#111713] px-5 py-3 text-xs font-bold text-white">Create your profile <ArrowUpRight className="size-4"/></Link></div>
    {creators.length ? <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{creators.map(({profile,name})=><article key={profile.id} className="overflow-hidden rounded-[25px] border border-[#e4e9e4] bg-white shadow-[0_8px_30px_rgba(24,39,30,.04)]"><div className="flex items-center gap-4 p-5"><div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[#eaf1eb] text-[#367b65]">{profile.profileImageUrl ? <img src={profile.profileImageUrl} alt="" className="size-full object-cover"/> : <UserRound className="size-6"/>}</div><div className="min-w-0"><h2 className="truncate text-base font-semibold text-[#1c261f]">{name}</h2><p className="mt-1 text-xs text-[#758078]">{profile.headline || "Creative professional"}</p></div></div><div className="border-t border-[#edf0ed] px-5 py-4"><p className="line-clamp-3 min-h-[60px] text-sm leading-6 text-[#778078]">{profile.bio || "A visual storyteller open to new collaborations."}</p><div className="mt-4 flex items-center justify-between text-[11px] text-[#89928b]"><span className="flex items-center gap-1.5"><MapPin className="size-3.5"/>{profile.location || "India"}</span><span className="font-bold text-[#285c49]">{profile.hourlyRateINR ? "₹"+profile.hourlyRateINR.toLocaleString("en-IN")+"/hr" : "Rate on request"}</span></div><div className="mt-4 flex flex-wrap gap-2">{((profile.categories as string[] | null)||[]).slice(0,3).map(tag=><span key={tag} className="rounded-full bg-[#f1f4f0] px-3 py-1.5 text-[10px] font-semibold text-[#627066]">{tag}</span>)}</div></div></article>)}</div> : <section className="mt-9 rounded-[28px] border border-[#e4e9e4] bg-white px-6 py-16 text-center shadow-sm sm:py-20"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#eaf3ed] text-[#367b65]"><Camera className="size-6"/></span><h2 className="mt-5 text-2xl font-semibold tracking-tight text-[#1d2821]">A creative community in the making.</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7b857d]">Published creator profiles will appear here. Set up your profile to be discoverable when creator onboarding is enabled.</p></section>}
  </main><Footer/></div>;
}
