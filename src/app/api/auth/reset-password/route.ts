import { NextResponse } from "next/server";
import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { emailTokens, users } from "@/db/schema";
import { hashEmailToken } from "@/lib/account-email";
import { hashPassword } from "@/lib/member-auth";
export async function POST(request:Request) {
 const parsed=z.object({token:z.string().min(30).max(100),password:z.string().min(8).max(128)}).safeParse(await request.json().catch(()=>null));
 if(!parsed.success) return NextResponse.json({error:"Provide a valid reset link and a password of at least 8 characters."},{status:400});
 try {
  const [entry]=await db.select().from(emailTokens).where(and(eq(emailTokens.tokenHash,hashEmailToken(parsed.data.token)),eq(emailTokens.purpose,"reset_password"),gt(emailTokens.expiresAt,new Date()))).limit(1);
  if(!entry) return NextResponse.json({error:"This reset link is invalid or expired."},{status:400});
  await db.update(users).set({passwordHash:await hashPassword(parsed.data.password)}).where(eq(users.id,entry.userId));
  await db.delete(emailTokens).where(eq(emailTokens.userId,entry.userId));
  return NextResponse.json({message:"Password updated. Please sign in again."});
 } catch(error) { console.error("Password reset failed",error); return NextResponse.json({error:"Could not reset password."},{status:500}); }
}