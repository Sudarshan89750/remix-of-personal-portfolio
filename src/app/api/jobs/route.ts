import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";
import { consumeRateLimit } from "@/lib/rate-limit";

const input=z.object({title:z.string().trim().min(8).max(180),description:z.string().trim().min(30).max(10000),category:z.string().trim().min(2).max(80),skills:z.array(z.string().trim().min(1).max(40)).max(20).default([]),location:z.string().trim().max(160).optional(),workMode:z.enum(["remote","onsite","hybrid"]).default("remote"),budgetType:z.enum(["fixed","hourly"]),budgetMinINR:z.number().int().positive().optional(),budgetMaxINR:z.number().int().positive().optional()}).refine(v=>!v.budgetMinINR||!v.budgetMaxINR||v.budgetMinINR<=v.budgetMaxINR,{message:"Minimum budget cannot exceed maximum budget."});
export async function POST(request:Request) {
 const clientId=getSessionUserId(request);
 if(!clientId) return NextResponse.json({error:"Sign in to post a brief."},{status:401});
 if(!(await consumeRateLimit(request,"job-create-"+clientId,8,3600)))return NextResponse.json({error:"Brief publishing limit reached. Try again later."},{status:429});
 const parsed=input.safeParse(await request.json().catch(()=>null));
 if(!parsed.success) return NextResponse.json({error:"Check the brief details and budget."},{status:400});
 try {
  const v=parsed.data;
  const [job]=await db.insert(jobs).values({clientId,title:v.title,description:v.description,category:v.category,skills:v.skills,location:v.location||null,workMode:v.workMode,budgetType:v.budgetType,budgetMinINR:v.budgetMinINR??null,budgetMaxINR:v.budgetMaxINR??null,status:"open"}).returning();
  return NextResponse.json({job},{status:201});
 } catch(error) { console.error("Job creation failed",error);return NextResponse.json({error:"Could not publish this brief."},{status:500}); }
}
