import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { moderationReports } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";
import { consumeRateLimit } from "@/lib/rate-limit";
const input=z.object({targetUserId:z.string().uuid().optional(),jobId:z.string().uuid().optional(),reason:z.enum(["spam","harassment","fraud","impersonation","inappropriate_content","other"]),details:z.string().trim().max(2000).optional()}).refine(v=>Boolean(v.targetUserId||v.jobId));
export async function POST(request:Request){
 const userId=getSessionUserId(request);if(!userId)return NextResponse.json({error:"Sign in required."},{status:401});
 if(!(await consumeRateLimit(request,"report-"+userId,5,3600)))return NextResponse.json({error:"You have submitted too many reports. Try again later."},{status:429});
 const parsed=input.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Choose a valid report target and reason."},{status:400});
 if(parsed.data.targetUserId===userId)return NextResponse.json({error:"You cannot report your own account."},{status:400});
 try{const [report]=await db.insert(moderationReports).values({reporterId:userId,...parsed.data,targetUserId:parsed.data.targetUserId||null,jobId:parsed.data.jobId||null,details:parsed.data.details||null}).returning();return NextResponse.json({report:{id:report.id,status:report.status}},{status:201});}
 catch(error){console.error("Report submission failed",error);return NextResponse.json({error:"Could not submit this report."},{status:500});}
}