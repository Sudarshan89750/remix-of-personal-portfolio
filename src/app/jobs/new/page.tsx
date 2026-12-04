import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { JobForm } from "@/components/jobs/job-form";
export const metadata={title:"Post a creative brief"};
export default function NewJobPage(){return <div className="min-h-screen bg-[#f1f3f0]"><Header/><main id="main-content" className="mx-auto max-w-[900px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14"><Link href="/jobs" className="inline-flex items-center gap-2 text-xs font-semibold text-[#6c796f]"><ArrowLeft className="size-3.5"/>Back to jobs</Link><p className="mt-8 text-[10px] font-bold uppercase tracking-[.18em] text-[#668c76]">For clients and teams</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.06em] text-[#1c261f] sm:text-5xl">Tell us what you’re making.</h1><p className="mb-8 mt-3 max-w-xl text-sm leading-6 text-[#778078]">Share a clear brief and help the right creative people understand your project.</p><JobForm/></main><Footer/></div>}
