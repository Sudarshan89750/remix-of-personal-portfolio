import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSessionToken, verifyPassword, sessionCookieName, sessionMaxAge } from "@/lib/member-auth";
import { consumeRateLimit } from "@/lib/rate-limit";

const input=z.object({email:z.string().trim().email().max(255),password:z.string().min(1).max(128)});
export async function POST(request:Request) {
 try {
  if (!(await consumeRateLimit(request,"member-login",10,900))) return NextResponse.json({error:"Too many sign-in attempts. Try again in 15 minutes."},{status:429});
  const parsed=input.safeParse(await request.json().catch(()=>null));
  if(!parsed.success) return NextResponse.json({error:"Enter a valid email and password."},{status:400});
  if((process.env.AUTH_SECRET?.length || 0)<32) return NextResponse.json({error:"Account sign-in is not configured."},{status:503});
  const [user]=await db.select().from(users).where(eq(users.email,parsed.data.email.toLowerCase())).limit(1);
  if(!user?.passwordHash||!(await verifyPassword(parsed.data.password,user.passwordHash))) return NextResponse.json({error:"Email or password is incorrect."},{status:401});
  if(!user.emailVerifiedAt) return NextResponse.json({error:"Verify your email before signing in. You can request a new verification link."},{status:403});
  const response=NextResponse.json({user:{id:user.id,firstName:user.firstName,lastName:user.lastName,email:user.email}});
  response.cookies.set(sessionCookieName,createSessionToken(user.id),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:sessionMaxAge});
  return response;
 } catch(error) { console.error("Member login failed",error); return NextResponse.json({error:"Unable to sign in right now."},{status:500}); }
}