import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { accountLink, issueEmailToken, sendAccountEmail } from "@/lib/account-email";
import { consumeRateLimit } from "@/lib/rate-limit";
export async function POST(request:Request){
 if(!(await consumeRateLimit(request,"resend-verification",3,3600)))return NextResponse.json({message:"If the account needs verification, a new link will be sent."});
 const parsed=z.object({email:z.string().email().max(255)}).safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"If the account needs verification, a new link will be sent."});
 try{const [user]=await db.select({id:users.id,email:users.email,firstName:users.firstName,emailVerifiedAt:users.emailVerifiedAt}).from(users).where(eq(users.email,parsed.data.email.toLowerCase())).limit(1);if(user&&!user.emailVerifiedAt){const token=await issueEmailToken(user.id,"verify_email",1440);await sendAccountEmail(user.email,"Verify your PhotoGigs email",`<p>Hi ${user.firstName.replace(/[&<>"]/g,"")},</p><p><a href="${accountLink("/verify-email",token)}">Verify your email address</a></p><p>This link expires in 24 hours.</p>`);}}catch(error){console.error("Resend verification failed",error);}
 return NextResponse.json({message:"If the account needs verification, a new link will be sent."});
}