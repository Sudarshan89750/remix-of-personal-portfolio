import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { jobs, proposals, notifications } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";
import { consumeRateLimit } from "@/lib/rate-limit";
import { isBlockedEitherWay } from "@/lib/moderation";

const input=z.object({coverLetter:z.string().trim().min(40).max(6000),bidINR:z.number().int().positive(),deliveryDays:z.number().int().positive().max(365).optional()});
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}) {
 const creatorId=getSessionUserId(request);
 if(!creatorId) return NextResponse.json({error:"Sign in to send a proposal."},{status:401});
 const {id}=await params;
 if(!(await consumeRateLimit(request,"proposal-create-"+creatorId,20,3600)))return NextResponse.json({error:"Proposal limit reached. Try again later."},{status:429});
 const parsed=input.safeParse(await request.json().catch(()=>null));
 if(!parsed.success) return NextResponse.json({error:"Add a clear proposal, a valid bid and delivery estimate."},{status:400});
 try {
  const [job]=await db.select({id:jobs.id,clientId:jobs.clientId,status:jobs.status}).from(jobs).where(eq(jobs.id,id)).limit(1);
  if(!job||job.status!=="open") return NextResponse.json({error:"This brief is no longer open."},{status:404});
  if(job.clientId===creatorId) return NextResponse.json({error:"You cannot apply to your own brief."},{status:403});
  if(await isBlockedEitherWay(creatorId,job.clientId))return NextResponse.json({error:"You cannot interact with this client."},{status:403});
  const [existing]=await db.select({id:proposals.id}).from(proposals).where(and(eq(proposals.jobId,id),eq(proposals.creatorId,creatorId))).limit(1);
  if(existing) return NextResponse.json({error:"You have already sent a proposal for this brief."},{status:409});
  const [proposal]=await db.insert(proposals).values({jobId:id,creatorId,...parsed.data,status:"submitted"}).returning();
  await db.insert(notifications).values({userId:job.clientId,type:"new_proposal",title:"A creator sent a proposal",body:"A new proposal is waiting for your review.",href:"/workspace"});
  return NextResponse.json({proposal},{status:201});
 } catch(error) { console.error("Proposal submission failed",error);return NextResponse.json({error:"Could not send your proposal."},{status:500}); }
}
