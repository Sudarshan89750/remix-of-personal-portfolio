import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { conversations, messages, notifications, users } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";
import { consumeRateLimit } from "@/lib/rate-limit";
import { isBlockedEitherWay } from "@/lib/moderation";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = getSessionUserId(request);
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid conversation." }, { status: 400 });
  const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
  if (!conversation || !(conversation.participantIds as string[]).includes(userId)) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  const recipient = (conversation.participantIds as string[]).find((participant) => participant !== userId);
  if (recipient && await isBlockedEitherWay(userId, recipient)) return NextResponse.json({ error: "Messaging is unavailable between these accounts." }, { status: 403 });
  const rows = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt)).limit(300);
  return NextResponse.json({ messages: rows });
}

const input = z.object({ body: z.string().trim().min(1).max(5000) });
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = getSessionUserId(request);
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await params;
  if (!(await consumeRateLimit(request, "message-send-" + userId, 30, 60))) return NextResponse.json({ error: "You are sending messages too quickly." }, { status: 429 });
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Message must be between 1 and 5000 characters." }, { status: 400 });
  try {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
    if (!conversation || !(conversation.participantIds as string[]).includes(userId)) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    const recipient = (conversation.participantIds as string[]).find((participant) => participant !== userId);
    if (recipient && await isBlockedEitherWay(userId, recipient)) return NextResponse.json({ error: "Messaging is unavailable between these accounts." }, { status: 403 });
    const [message] = await db.insert(messages).values({ conversationId: id, senderId: userId, body: parsed.data.body }).returning();
    await db.update(conversations).set({ lastMessageAt: new Date() }).where(eq(conversations.id, id));
    if (recipient) {
      const [sender] = await db.select({ firstName: users.firstName }).from(users).where(eq(users.id, userId)).limit(1);
      await db.insert(notifications).values({ userId: recipient, type: "new_message", title: "New message from " + (sender?.firstName || "a member"), body: parsed.data.body.slice(0, 140), href: "/workspace" });
    }
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("Message send failed", error);
    return NextResponse.json({ error: "Could not send message." }, { status: 500 });
  }
}
