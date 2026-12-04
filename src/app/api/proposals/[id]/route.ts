import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { proposals, jobs, notifications, conversations } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";

const input = z.object({ status: z.enum(["accepted", "rejected"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const clientId = getSessionUserId(request);
  if (!clientId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const { id } = await params;
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid proposal status." }, { status: 400 });

  try {
    const [row] = await db.select({
      proposal: proposals,
      jobClientId: jobs.clientId,
      jobStatus: jobs.status,
    }).from(proposals).innerJoin(jobs, eq(proposals.jobId, jobs.id))
      .where(eq(proposals.id, id)).limit(1);

    if (!row || row.jobClientId !== clientId) {
      return NextResponse.json({ error: "Proposal not found." }, { status: 404 });
    }
    if (row.proposal.status !== "submitted") {
      return NextResponse.json({ error: "This proposal has already been reviewed." }, { status: 409 });
    }

    if (parsed.data.status === "accepted") {
      // Claim the open job first. Only one concurrent request can change open -> filled.
      const [claimedJob] = await db.update(jobs)
        .set({ status: "filled", updatedAt: new Date() })
        .where(and(eq(jobs.id, row.proposal.jobId), eq(jobs.status, "open")))
        .returning({ id: jobs.id });

      if (!claimedJob) {
        return NextResponse.json({ error: "This brief has already been filled or closed." }, { status: 409 });
      }
    }

    const [updated] = await db.update(proposals)
      .set({ status: parsed.data.status })
      .where(and(eq(proposals.id, id), eq(proposals.status, "submitted")))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Proposal was already reviewed." }, { status: 409 });
    }

    await db.insert(notifications).values({
      userId: updated.creatorId,
      type: "proposal_update",
      title: parsed.data.status === "accepted" ? "Your proposal was accepted" : "Your proposal was declined",
      body: parsed.data.status === "accepted"
        ? "The client selected your proposal. You can now coordinate in your inbox."
        : "The client reviewed your proposal.",
      href: "/inbox",
    });

    if (parsed.data.status === "accepted") {
      await db.insert(conversations).values({
        jobId: updated.jobId,
        participantIds: [clientId, updated.creatorId],
      });

      const otherProposals = await db.update(proposals)
        .set({ status: "rejected" })
        .where(and(eq(proposals.jobId, updated.jobId), eq(proposals.status, "submitted")))
        .returning({ creatorId: proposals.creatorId });

      if (otherProposals.length) {
        await db.insert(notifications).values(otherProposals.map((proposal) => ({
          userId: proposal.creatorId,
          type: "proposal_update",
          title: "This brief has been filled",
          body: "The client selected another creator for this project.",
          href: "/workspace",
        })));
      }
    }

    return NextResponse.json({ proposal: updated });
  } catch (error) {
    console.error("Proposal review failed", error);
    return NextResponse.json({ error: "Could not update proposal." }, { status: 500 });
  }
}
