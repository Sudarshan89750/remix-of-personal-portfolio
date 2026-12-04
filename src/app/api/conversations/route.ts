import { NextResponse } from "next/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { conversations, jobs, proposals, users } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";
import { isBlockedEitherWay } from "@/lib/moderation";

const input = z.object({
  jobId: z.string().uuid(),
  otherUserId: z.string().uuid(),
});

export async function GET(request: Request) {
  const userId = getSessionUserId(request);
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  try {
    const all = await db.select().from(conversations).orderBy(desc(conversations.lastMessageAt)).limit(150);
    const mine = all.filter((conversation) =>
      (conversation.participantIds as string[]).includes(userId)
    );
    const otherIds = mine
      .map((conversation) => (conversation.participantIds as string[]).find((id) => id !== userId))
      .filter((id): id is string => Boolean(id));
    const people = otherIds.length
      ? await db.select({ id: users.id, firstName: users.firstName, lastName: users.lastName })
          .from(users).where(inArray(users.id, otherIds))
      : [];
    const peopleById = new Map(people.map((person) => [person.id, person]));
    return NextResponse.json({
      conversations: mine.map((conversation) => ({
        ...conversation,
        otherUser: peopleById.get(
          (conversation.participantIds as string[]).find((id) => id !== userId) || ""
        ) || null,
      })),
    });
  } catch (error) {
    console.error("Conversation list failed", error);
    return NextResponse.json({ error: "Could not load conversations." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const userId = getSessionUserId(request);
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success || parsed.data.otherUserId === userId) {
    return NextResponse.json({ error: "Invalid conversation details." }, { status: 400 });
  }

  const { jobId, otherUserId } = parsed.data;

  try {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
    if (!job) return NextResponse.json({ error: "Brief not found." }, { status: 404 });

    const isClient = userId === job.clientId;
    const creatorId = isClient ? otherUserId : userId;
    if (!isClient && otherUserId !== job.clientId) {
      return NextResponse.json({ error: "Only the client and hired creator can chat." }, { status: 403 });
    }

    if (await isBlockedEitherWay(userId, otherUserId)) return NextResponse.json({ error: "Messaging is unavailable between these accounts." }, { status: 403 });

    const [acceptedProposal] = await db.select({ id: proposals.id })
      .from(proposals)
      .where(and(
        eq(proposals.jobId, jobId),
        eq(proposals.creatorId, creatorId),
        eq(proposals.status, "accepted"),
      ))
      .limit(1);

    if (!acceptedProposal) {
      return NextResponse.json({ error: "Chat becomes available after the client accepts a proposal." }, { status: 403 });
    }

    const [existing] = await db.select().from(conversations)
      .where(eq(conversations.jobId, jobId))
      .limit(1);
    if (existing) {
      const participants = existing.participantIds as string[];
      if (participants.includes(userId) && participants.includes(otherUserId)) {
        return NextResponse.json({ conversation: existing });
      }
      return NextResponse.json({ error: "This brief already has a different conversation." }, { status: 409 });
    }

    const [conversation] = await db.insert(conversations)
      .values({ jobId, participantIds: [job.clientId, creatorId] })
      .returning();

    return NextResponse.json({ conversation }, { status: 201 });
  } catch (error) {
    // A concurrent request may have created the one allowed conversation first.
    const [existing] = await db.select().from(conversations)
      .where(eq(conversations.jobId, jobId))
      .limit(1).catch(() => []);
    if (existing && (existing.participantIds as string[]).includes(userId) &&
        (existing.participantIds as string[]).includes(otherUserId)) {
      return NextResponse.json({ conversation: existing });
    }
    console.error("Conversation creation failed", error);
    return NextResponse.json({ error: "Could not start conversation." }, { status: 500 });
  }
}
