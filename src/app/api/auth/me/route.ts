import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";
export async function GET(request:Request) {
 const userId=getSessionUserId(request);
 if(!userId) return NextResponse.json({user:null},{status:401});
 const [user]=await db.select({id:users.id,email:users.email,firstName:users.firstName,lastName:users.lastName}).from(users).where(eq(users.id,userId)).limit(1);
 return user ? NextResponse.json({user}) : NextResponse.json({user:null},{status:401});
}
