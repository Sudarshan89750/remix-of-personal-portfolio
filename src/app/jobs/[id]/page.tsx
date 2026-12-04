import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, ArrowUpRight, MapPin, Clock3 } from "lucide-react";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ReportAction } from "@/components/moderation/report-action";

export const revalidate = 0;
const money=(n?:number|null)=>n==null?"Budget open":"₹"+n.toLocaleString("en-IN");
export default async function JobDetailPage({params}:{params:Promise<{id:string}>}) {
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id)) notFound();
 let job;
 try { const rows=await db.select().from(jobs).where(eq(jobs.id,id)).limit(1); job=rows[0]; } catch(error) { console.error("Could not load job",error); }
 if(!job || job.status!=="open") notFound();
 return <div className="min-h-screen bg-[#f1f3f0]"><Header/><main id="main-content" className="mx-auto max-w-[1100px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14"><Link href="/jobs" className="inline-flex items-center gap-2 text-xs font-semibold text-[#6c796f] hover:text-[#285c49]"><ArrowLeft className="size-3.5"/>All creative jobs</Link><article className="mt-7 rounded-[28px] border border-[#e4e9e4] bg-white p-6 shadow-[0_12px_45px_rgba(24,39,30,.05)] sm:p-10"><div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#648a73]"><span>{job.category}</span><span className="size-1 rounded-full bg-[#b9c4ba]"/><span>{job.workMode||"Remote"}</span></div><div className="mt-4 flex flex-col justify-between gap-6 md:flex-row"><div><h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-[-.05em] text-[#1c261f] sm:text-4xl">{job.title}</h1><p className="mt-3 flex items-center gap-2 text-xs text-[#89928b]"><MapPin className="size-3.5"/>{job.location||"Location flexible"}<span className="mx-1">·</span><Clock3 className="size-3.5"/>Posted {job.createdAt.toLocaleDateString("en-IN")}</p></div><div className="shrink-0 md:text-right"><p className="text-xl font-bold text-[#285c49]">{money(job.budgetMinINR)}{job.budgetMaxINR?" – "+money(job.budgetMaxINR):""}</p><p className="mt-1 text-[10px] text-[#89928b]">{job.budgetType==="fixed"?"Fixed project":"Flexible budget"}</p></div></div><div className="my-8 border-t border-[#edf0ed]"/><h2 className="text-lg font-semibold text-[#202a23]">About this brief</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#68756c]">{job.description}</p><h2 className="mt-8 text-lg font-semibold text-[#202a23]">Skills and experience</h2><div className="mt-3 flex flex-wrap gap-2">{((job.skills as string[]|null)||[]).map(skill=><span key={skill} className="rounded-full bg-[#f1f4f0] px-3 py-1.5 text-[10px] font-semibold text-[#627066]">{skill}</span>)}</div><div className="mt-10 rounded-[22px] bg-[#f3f6f2] p-5 sm:flex sm:items-center sm:justify-between sm:gap-5"><div><h2 className="font-semibold text-[#202a23]">Interested in this project?</h2><p className="mt-1 text-xs leading-5 text-[#778078]">Send a short introduction, your approach and a project quote.</p></div><Link href={"/jobs/"+job.id+"/proposals/new"} className="mt-4 inline-flex shrink-0 items-center gap-2 rounded-full bg-[#174f45] px-5 py-3 text-xs font-bold text-white sm:mt-0">Open workspace <ArrowUpRight className="size-4"/></Link></div><ReportAction jobId={job.id}/></article></main><Footer/></div>;
}
