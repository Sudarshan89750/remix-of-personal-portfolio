import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProposalForm } from "@/components/jobs/proposal-form";
export const revalidate=0;
export default async function NewProposalPage({params}:{params:Promise<{id:string}>}){const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))notFound();let job;try{const rows=await db.select({id:jobs.id,title:jobs.title,status:jobs.status}).from(jobs).where(eq(jobs.id,id)).limit(1);job=rows[0];}catch(error){console.error(error);}if(!job||job.status!=="open")notFound();return <div className="min-h-screen bg-[#f1f3f0]"><Header/><main id="main-content" className="mx-auto max-w-[900px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14"><Link href={"/jobs/"+id} className="inline-flex items-center gap-2 text-xs font-semibold text-[#6c796f]"><ArrowLeft className="size-3.5"/>Back to brief</Link><p className="mt-8 text-[10px] font-bold uppercase tracking-[.18em] text-[#668c76]">Creator proposal</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.06em] text-[#1c261f] sm:text-5xl">Make your case.</h1><p className="mb-8 mt-3 text-sm leading-6 text-[#778078]">Applying to <strong className="text-[#35443a]">{job.title}</strong></p><ProposalForm jobId={id}/></main><Footer/></div>}
