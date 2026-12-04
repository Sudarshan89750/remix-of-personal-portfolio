import { NextResponse } from "next/server";
import { and,eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){const userId=getSessionUserId(request);if(!userId)return NextResponse.json({error:"Sign in required."},{status:401});const {id}=await params;try{const [item]=await db.update(notifications).set({readAt:new Date()}).where(and(eq(notifications.id,id),eq(notifications.userId,userId))).returning();if(!item)return NextResponse.json({error:"Notification not found."},{status:404});return NextResponse.json({notification:item});}catch(error){console.error("Notification update failed",error);return NextResponse.json({error:"Could not update notification."},{status:500});}}
