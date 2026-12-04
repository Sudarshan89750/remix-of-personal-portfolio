import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, ArrowUpRight, MapPin, UserRound } from "lucide-react";
import { db } from "@/db";
import { creatorProfiles, users } from "@/db/schema";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ReportAction } from "@/components/moderation/report-action";

export const revalidate = 0;

export default async function CreatorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  let profile;
  try {
    const [row] = await db.select({
      profile: creatorProfiles,
      firstName: users.firstName,
      lastName: users.lastName,
    }).from(creatorProfiles)
      .innerJoin(users, eq(creatorProfiles.userId, users.id))
      .where(eq(creatorProfiles.id, id))
      .limit(1);
    profile = row;
  } catch (error) {
    console.error("Could not load creator profile", error);
  }
  if (!profile || !profile.profile.isPublished) notFound();

  const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ");
  const skills = (profile.profile.skills as string[] | null) || [];
  const categories = (profile.profile.categories as string[] | null) || [];
  const portfolio = (profile.profile.portfolioUrls as string[] | null) || [];

  return <div className="min-h-screen bg-[#f1f3f0]">
    <Header />
    <main id="main-content" className="mx-auto max-w-[1100px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14">
      <Link href="/creators" className="inline-flex items-center gap-2 text-xs font-semibold text-[#6c796f] hover:text-[#285c49]"><ArrowLeft className="size-3.5" />All creators</Link>
      <article className="mt-7 overflow-hidden rounded-[28px] border border-[#e4e9e4] bg-white shadow-[0_12px_45px_rgba(24,39,30,.05)]">
        <div className="bg-[#174f45] px-6 py-10 text-white sm:px-10 sm:py-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-white/20 bg-white/10 text-white">
              {profile.profile.profileImageUrl ? <img src={profile.profile.profileImageUrl} alt={name} className="size-full object-cover" /> : <UserRound className="size-10" />}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#b9d9cb]">Independent creative</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-.05em] sm:text-4xl">{name}</h1>
              <p className="mt-2 text-sm text-white/75">{profile.profile.headline || "Creative professional"}</p>
              <p className="mt-3 flex items-center gap-2 text-xs text-white/65"><MapPin className="size-3.5" />{profile.profile.location || "India"}</p>
            </div>
          </div>
        </div>
        <div className="grid gap-10 p-6 sm:p-10 md:grid-cols-[1fr_280px]">
          <div>
            <h2 className="text-lg font-semibold text-[#202a23]">About</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#68756c]">{profile.profile.bio || "This creator is open to new collaborations."}</p>
            {categories.length > 0 && <><h2 className="mt-9 text-lg font-semibold text-[#202a23]">Creative disciplines</h2><div className="mt-3 flex flex-wrap gap-2">{categories.map(item => <span key={item} className="rounded-full bg-[#edf4ee] px-3 py-2 text-xs font-semibold text-[#3f7458]">{item}</span>)}</div></>}
            {skills.length > 0 && <><h2 className="mt-9 text-lg font-semibold text-[#202a23]">Skills</h2><div className="mt-3 flex flex-wrap gap-2">{skills.map(item => <span key={item} className="rounded-full bg-[#f1f4f0] px-3 py-2 text-xs font-semibold text-[#627066]">{item}</span>)}</div></>}
            <h2 className="mt-9 text-lg font-semibold text-[#202a23]">Selected work</h2>
            {portfolio.length ? <div className="mt-3 grid gap-3 sm:grid-cols-2">{portfolio.map((url, index) => <a key={url} href={url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 rounded-2xl border border-[#e6ebe6] p-4 text-sm font-medium text-[#365c48] transition hover:border-[#9bb9a5] hover:bg-[#f7faf7]"><span className="truncate">Portfolio link {index + 1}</span><ArrowUpRight className="size-4 shrink-0" /></a>)}</div> : <p className="mt-3 text-sm text-[#89928b]">Portfolio links have not been added yet.</p>}
          </div>
          <aside className="h-fit rounded-[22px] bg-[#f3f6f2] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#7b897e]">Availability</p>
            <p className="mt-2 text-sm font-semibold capitalize text-[#285c49]">{(profile.profile.availability || "available").replaceAll("_", " ")}</p>
            <div className="my-5 border-t border-[#e1e8e1]" />
            <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#7b897e]">Indicative rate</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#202a23]">{profile.profile.hourlyRateINR ? "₹" + profile.profile.hourlyRateINR.toLocaleString("en-IN") : "On request"}<span className="text-xs font-normal text-[#89928b]">{profile.profile.hourlyRateINR ? " / hour" : ""}</span></p>
            <Link href="/signup" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#174f45] px-4 py-3 text-xs font-bold text-white">Join to collaborate <ArrowUpRight className="size-4" /></Link><ReportAction targetUserId={profile.profile.userId} allowBlock />
          </aside>
        </div>
      </article>
    </main>
    <Footer />
  </div>;
}
