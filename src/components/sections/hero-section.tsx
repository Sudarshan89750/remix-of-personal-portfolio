"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, Camera, Check, Sparkles } from "lucide-react";
import { formatDeadline, formatINR, formatPrizes, type Competition } from "@/data/competitions";

export function HeroSection({ competition }: { competition: Competition }) {
  const imageSrc = competition.heroPosterUrl || "/hero-default.jpg";

  return (
    <section className="relative overflow-hidden pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
      <div className="pointer-events-none absolute -right-40 top-0 size-[580px] rounded-full bg-[#dcebe3]/70 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 top-52 size-[440px] rounded-full bg-[#e9e7fb]/65 blur-3xl" />
      <div className="relative mx-auto grid max-w-[1380px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[.92fr_1.08fr] lg:gap-14 xl:px-12">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce8df] bg-white/80 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.15em] text-[#36735d] shadow-sm">
            <span className="size-1.5 rounded-full bg-[#51a77d]"/>
            The creative community, in focus
          </div>
          <h1 className="max-w-[690px] font-display text-[clamp(3.1rem,6.4vw,6.1rem)] font-medium leading-[.99] tracking-[-.075em] text-[#141a16]">
            Make your work <span className="font-serif font-normal italic tracking-[-.065em] text-[#367b65]">impossible</span> to ignore.
          </h1>
          <p className="mt-7 max-w-[530px] text-[15px] leading-7 text-[#68736c] sm:text-[17px] sm:leading-8">
            A home for photographers and content creators to showcase their craft, enter creative challenges and get discovered for the work they love.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/#register" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#111713] px-6 py-3.5 text-[12px] font-bold text-white shadow-lg shadow-[#12251c]/10 transition hover:-translate-y-0.5 hover:bg-[#245442]">Join the community <ArrowRight className="size-4"/></Link>
            <Link href="/competitions" className="inline-flex items-center justify-center gap-2 rounded-full border border-[#dfe5df] bg-white/80 px-6 py-3.5 text-[12px] font-bold text-[#28332c] transition hover:border-[#b9cbbf] hover:bg-white">Explore competitions <ArrowDownRight className="size-4"/></Link>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#dfe5df] pt-6">
            <div className="flex -space-x-2">
              {["#d9e9e0","#e9e4fb","#f2e8d7","#dce8ef"].map((c,i)=><span key={i} className="grid size-8 place-items-center rounded-full border-2 border-[#f2f4f1] text-[10px] font-bold text-[#345849]" style={{background:c}}>{["P","C","V","F"][i]}</span>)}
            </div>
            <p className="text-[11px] text-[#79827b]"><strong className="text-[#27342c]">Built for creators</strong> at every stage of the journey</p>
            <span className="hidden h-4 w-px bg-[#d8dfd9] sm:block"/>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#47745e]"><Check className="size-3.5"/> Creator-first community</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[690px] lg:ml-auto">
          <div className="absolute -inset-3 rotate-[-2deg] rounded-[34px] bg-[#dce8e0] sm:-inset-4 sm:rounded-[42px]"/>
          <div className="relative overflow-hidden rounded-[28px] border-[7px] border-white bg-[#d8e2dc] shadow-[0_30px_80px_rgba(30,52,40,.16)] sm:rounded-[36px] sm:border-[10px]">
            <div className="relative aspect-[1.06/1] min-h-[340px] sm:aspect-[1.16/1]">
              <Image src={imageSrc} alt={`Featured creative challenge: ${competition.title}`} fill priority sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover object-center"/>
              <div className="absolute inset-0 bg-gradient-to-t from-[#101914]/80 via-[#101914]/10 to-transparent"/>
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/25 bg-black/20 px-3 py-2 text-[9px] font-bold uppercase tracking-[.14em] text-white backdrop-blur-md sm:left-7 sm:top-7"><Sparkles className="size-3.5"/> Featured challenge</div>
              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8">
                <p className="text-[9px] font-bold uppercase tracking-[.2em] text-white/65">PhotoGigs · Season {competition.season}</p>
                <h2 className="mt-2 max-w-[500px] text-2xl font-semibold leading-tight tracking-[-.04em] sm:text-4xl">{competition.title}</h2>
                <p className="mt-2 max-w-md text-xs leading-5 text-white/75 sm:text-sm">{competition.subtitle}</p>
                <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-white/20 pt-4">
                  <div><p className="text-[9px] uppercase tracking-[.16em] text-white/55">Prize pool</p><p className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{formatPrizes(competition)}</p></div>
                  <Link href={`/competitions/${competition.slug}`} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[10px] font-bold text-[#17251c] transition hover:bg-[#e8f1eb]">View challenge <ArrowRight className="size-3.5"/></Link>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 right-3 flex items-center gap-3 rounded-2xl border border-[#e5eae5] bg-white px-4 py-3 shadow-[0_12px_35px_rgba(26,44,33,.12)] sm:-right-4 sm:bottom-8 sm:px-5">
            <span className="grid size-9 place-items-center rounded-xl bg-[#eaf3ed] text-[#39755e]"><Camera className="size-4"/></span>
            <div><p className="text-[9px] font-semibold uppercase tracking-[.12em] text-[#88928a]">Entry fee</p><p className="text-sm font-bold text-[#202b24]">{formatINR(competition.entryFeeINR)}</p></div>
            <span className="ml-2 h-7 w-px bg-[#e7ebe7]"/>
            <div><p className="text-[9px] font-semibold uppercase tracking-[.12em] text-[#88928a]">Deadline</p><p className="text-sm font-bold text-[#202b24]">{formatDeadline(competition.deadline)}</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
