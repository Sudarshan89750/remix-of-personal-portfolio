import { NextResponse } from "next/server";
import { desc,eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";
export async function GET(request:Request){const userId=getSessionUserId(request);if(!userId)return NextResponse.json({error:"Sign in required."},{status:401});const rows=await db.select().from(notifications).where(eq(notifications.userId,userId)).orderBy(desc(notifications.createdAt)).limit(100);return NextResponse.json({notifications:rows});}
