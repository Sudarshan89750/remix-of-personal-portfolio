import React from "react";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { competitions } from "@/db/schema";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/hero-section";
import { MarqueeStrip } from "@/components/sections/marquee-strip";
import { CompetitionSection } from "@/components/sections/competition-section";
import { ScoringSection } from "@/components/sections/scoring-section";
import { HowItWorks } from "@/components/sections/how-it-works";
import { WhyPhotoGigs } from "@/components/sections/why-photogigs";
import { WinnersSection } from "@/components/sections/winners-section";
import { RegistrationSection } from "@/components/sections/registration-section";
import { FinalCTA } from "@/components/sections/final-cta";
import { MarketplaceSection } from "@/components/sections/marketplace-section";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowRight, Camera } from "lucide-react";
import { InstagramIcon } from "@/components/ui/icons";
import { brand } from "@/data/brand";

// Disable Next.js caching to fetch fresh DB data
export const revalidate = 0;

export default async function HomePage() {
  let competition = null;
  let dbError = false;

  try {
    const results = await db.select().from(competitions).orderBy(desc(competitions.id)).limit(1);
    competition = results[0] || null;
  } catch (error) {
    console.error("Database connection error on homepage:", error);
    dbError = true;
  }

  // Case 1: Database error
  if (dbError) {
    return (
      <div className="flex flex-col min-h-screen bg-background grain overflow-x-hidden">
        <Header />
        <main id="main-content" className="flex-1 flex items-center justify-center py-20 px-4">
          <div className="max-w-md w-full bg-surface border border-border rounded-3xl p-8 shadow-xl text-center flex flex-col items-center gap-5">
            <div className="size-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center" aria-hidden="true">
              <AlertCircle className="size-7" />
            </div>
            <div className="flex flex-col gap-2">
              <h1 className="font-display font-extrabold text-xl tracking-tight text-foreground">
                Database Connection Error
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We are currently experiencing issues connecting to our services. Please check back shortly or retry.
              </p>
            </div>
            <Button asChild variant="outline" className="w-full">
              <Link href="/">Try Again</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Case 2: No active competition — keep the full PhotoGigs landing page useful between seasons.
  if (!competition) {
    return (
      <div className="min-h-screen overflow-x-hidden bg-[#f1f3f0]">
        <Header />
        <main id="main-content">
          <section className="relative overflow-hidden pb-16 pt-12 sm:pt-16 lg:pb-24">
            <div className="pointer-events-none absolute -right-32 top-0 size-[560px] rounded-full bg-[#dcebe3] blur-3xl" />
            <div className="relative mx-auto grid max-w-[1380px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-14 xl:px-12">
              <div className="relative z-10">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#dce8df] bg-white/80 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.15em] text-[#36735d]"><span className="size-1.5 rounded-full bg-[#51a77d]"/> A platform for visual storytellers</span>
                <h1 className="mt-7 max-w-[690px] font-display text-[clamp(3.1rem,6.4vw,6.1rem)] font-medium leading-[.99] tracking-[-.075em] text-[#141a16]">Make your work <span className="font-serif font-normal italic text-[#367b65]">impossible</span> to ignore.</h1>
                <p className="mt-7 max-w-[530px] text-[15px] leading-7 text-[#68736c] sm:text-[17px] sm:leading-8">A home for photographers and content creators to showcase their craft, enter creative challenges and get discovered for the work they love.</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link href="/competitions" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#111713] px-6 py-3.5 text-[12px] font-bold text-white shadow-lg transition hover:-translate-y-0.5">Explore competitions <Camera className="size-4"/></Link>
                  <a href={brand.social.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-[#dfe5df] bg-white/80 px-6 py-3.5 text-[12px] font-bold text-[#28332c]">Follow the community <ArrowRight className="size-4"/></a>
                </div>
                <div className="mt-9 border-t border-[#dfe5df] pt-6 text-[11px] text-[#79827b]"><strong className="text-[#27342c]">For photographers, filmmakers and creators.</strong> Built around the work you make.</div>
              </div>
              <div className="relative mx-auto w-full max-w-[690px]">
                <div className="absolute -inset-3 rotate-[-2deg] rounded-[36px] bg-[#dce8e0]"/>
                <div className="relative overflow-hidden rounded-[30px] border-[9px] border-white bg-[#d8e2dc] shadow-[0_30px_80px_rgba(30,52,40,.16)]">
                  <div className="relative aspect-[1.12/1]">
                    <img src="/hero-default.jpg" alt="Creative photography showcase" className="absolute inset-0 size-full object-cover"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101914]/75 via-transparent to-transparent"/>
                    <div className="absolute bottom-0 p-7 text-white"><p className="text-[9px] font-bold uppercase tracking-[.2em] text-white/65">PhotoGigs community</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Your next frame starts here.</h2></div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="mx-auto max-w-[1380px] px-5 pb-16 sm:px-8 xl:px-12">
            <div className="grid gap-4 md:grid-cols-3">
              {[{n:"01",t:"Show your perspective",d:"Build a visible body of work and let your creative point of view lead."},{n:"02",t:"Take on a challenge",d:"Explore creative briefs and put your skills into practice."},{n:"03",t:"Get recognised",d:"Share your work with a community that celebrates visual storytelling."}].map(item=><article key={item.n} className="rounded-[26px] border border-[#e5e9e4] bg-white p-6 shadow-[0_8px_30px_rgba(24,39,30,.045)] sm:p-8"><p className="text-[10px] font-bold tracking-[.18em] text-[#6e9b84]">{item.n}</p><h2 className="mt-5 text-xl font-semibold tracking-tight text-[#1b241e]">{item.t}</h2><p className="mt-2 text-sm leading-6 text-[#78817a]">{item.d}</p></article>)}
            </div>
          </section>
          <MarketplaceSection />
          <section className="mx-auto max-w-[1380px] px-5 pb-20 sm:px-8 xl:px-12">
            <div className="flex flex-col items-start justify-between gap-5 rounded-[30px] bg-[#174f45] p-7 text-white sm:flex-row sm:items-center sm:p-10">
              <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#b9d9cb]">Between seasons</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">The next challenge is being curated.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/70">Follow PhotoGigs to hear when new competitions and creator opportunities open.</p></div>
              <a href={brand.social.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold text-[#173e35]">Follow PhotoGigs <ArrowRight className="size-4"/></a>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  // Case 3: Live competition layout
  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <Header season={competition.season} />
      <main id="main-content" className="flex-1">
        <HeroSection competition={competition} />
        <MarqueeStrip competition={competition} />
        <CompetitionSection competition={competition} />
        <HowItWorks steps={competition.steps} />
        <ScoringSection competition={competition} />
        <WhyPhotoGigs />
        <MarketplaceSection />
        <WinnersSection />
        <RegistrationSection competition={competition} />
        <FinalCTA competition={competition} />
      </main>
      <Footer season={competition.season} />
    </div>
  );
}
