import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSessionToken, hashPassword, sessionCookieName, sessionMaxAge } from "@/lib/member-auth";

const input=z.object({email:z.string().trim().email().max(255),password:z.string().min(8).max(128),firstName:z.string().trim().min(1).max(100),lastName:z.string().trim().min(1).max(100)});
export async function POST(request:Request) {
 try {
  const parsed=input.safeParse(await request.json());
  if(!parsed.success) return NextResponse.json({error:"Enter a valid name, email and password (at least 8 characters)."}, {status:400});
  if(!process.env.AUTH_SECRET&&!process.env.ADMIN_SALT) return NextResponse.json({error:"Account sign-in is not configured on this deployment."},{status:503});
  const data=parsed.data;
  const passwordHash=await hashPassword(data.password);
  const [user]=await db.insert(users).values({email:data.email.toLowerCase(),firstName:data.firstName,lastName:data.lastName,fullName:data.firstName+" "+data.lastName,passwordHash}).returning({id:users.id,firstName:users.firstName,lastName:users.lastName,email:users.email});
  const response=NextResponse.json({user});
  response.cookies.set(sessionCookieName,createSessionToken(user.id),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:sessionMaxAge});
  return response;
 } catch(error) {
  console.error("Member registration failed",error);
  return NextResponse.json({error:"An account with this email may already exist."},{status:409});
 }
}
