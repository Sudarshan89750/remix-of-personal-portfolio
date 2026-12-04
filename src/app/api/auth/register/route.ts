import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/member-auth";
import { accountLink, issueEmailToken, sendAccountEmail } from "@/lib/account-email";
import { consumeRateLimit } from "@/lib/rate-limit";

const input=z.object({email:z.string().trim().email().max(255),password:z.string().min(8).max(128),firstName:z.string().trim().min(1).max(100),lastName:z.string().trim().min(1).max(100)});
export async function POST(request:Request) {
 try {
  if ((process.env.AUTH_SECRET?.length || 0) < 32) return NextResponse.json({error:"Account sign-in is not configured."},{status:503});
  if (!(await consumeRateLimit(request,"member-register",5,900))) return NextResponse.json({error:"Too many registration attempts. Try again in 15 minutes."},{status:429});
  const parsed=input.safeParse(await request.json().catch(()=>null));
  if(!parsed.success) return NextResponse.json({error:"Enter a valid name, email and password (at least 8 characters)."},{status:400});
  const data=parsed.data;
  const [user]=await db.insert(users).values({email:data.email.toLowerCase(),firstName:data.firstName,lastName:data.lastName,fullName:data.firstName+" "+data.lastName,passwordHash:await hashPassword(data.password)}).returning({id:users.id,email:users.email,firstName:users.firstName});
  const token=await issueEmailToken(user.id,"verify_email",60*24);
  await sendAccountEmail(user.email,"Verify your PhotoGigs email",`<p>Hi ${user.firstName.replace(/[&<>"]/g,"")},</p><p>Confirm your email to activate your PhotoGigs account.</p><p><a href="${accountLink("/verify-email",token)}">Verify email address</a></p><p>This link expires in 24 hours.</p>`);
  return NextResponse.json({message:"Account created. Check your email for the verification link."},{status:201});
 } catch(error) {
  console.error("Member registration failed",error);
  return NextResponse.json({error:"Could not create the account. The email may already be registered, or email delivery is not configured."},{status:409});
 }
}