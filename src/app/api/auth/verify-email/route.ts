import { NextResponse } from "next/server";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { emailTokens, users } from "@/db/schema";
import { hashEmailToken } from "@/lib/account-email";
export async function GET(request:Request) {
 const token=new URL(request.url).searchParams.get("token")||"";
 if(token.length<30||token.length>100) return NextResponse.redirect(new URL("/verify-email?status=invalid",request.url));
 try {
  const [entry]=await db.select().from(emailTokens).where(and(eq(emailTokens.tokenHash,hashEmailToken(token)),eq(emailTokens.purpose,"verify_email"),gt(emailTokens.expiresAt,new Date()))).limit(1);
  if(!entry) return NextResponse.redirect(new URL("/verify-email?status=expired",request.url));
  await db.update(users).set({emailVerifiedAt:new Date()}).where(eq(users.id,entry.userId));
  await db.delete(emailTokens).where(eq(emailTokens.id,entry.id));
  return NextResponse.redirect(new URL("/login?verified=1",request.url));
 } catch(error) { console.error("Email verification failed",error); return NextResponse.redirect(new URL("/verify-email?status=error",request.url)); }
}