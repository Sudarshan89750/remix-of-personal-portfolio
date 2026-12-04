import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { accountLink, issueEmailToken, sendAccountEmail } from "@/lib/account-email";
import { consumeRateLimit } from "@/lib/rate-limit";
export async function POST(request:Request) {
 if(!(await consumeRateLimit(request,"password-reset",5,900))) return NextResponse.json({message:"If the account exists, a reset link will be sent."});
 const parsed=z.object({email:z.string().email().max(255)}).safeParse(await request.json().catch(()=>null));
 if(!parsed.success) return NextResponse.json({message:"If the account exists, a reset link will be sent."});
 try {
  const [user]=await db.select({id:users.id,email:users.email,firstName:users.firstName}).from(users).where(eq(users.email,parsed.data.email.toLowerCase())).limit(1);
  if(user&&user.emailVerifiedAt) { const token=await issueEmailToken(user.id,"reset_password",30); await sendAccountEmail(user.email,"Reset your PhotoGigs password",`<p>Hi ${user.firstName.replace(/[&<>"]/g,"")},</p><p><a href="${accountLink("/reset-password",token)}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, ignore this email.</p>`); }
 } catch(error) { console.error("Password reset request failed",error); }
 return NextResponse.json({message:"If the account exists, a reset link will be sent."});
}