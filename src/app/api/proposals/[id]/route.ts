import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { proposals, jobs } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";

const input = z.object({ status: z.enum(["accepted", "rejected"]) });
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const clientId = getSessionUserId(request);
  if (!clientId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid proposal." }, { status: 400 });
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid proposal status." }, { status: 400 });
  try {
    const [owned] = await db.select({ id: proposals.id, status: proposals.status }).from(proposals)
      .innerJoin(jobs, eq(proposals.jobId, jobs.id))
      .where(and(eq(proposals.id, id), eq(jobs.clientId, clientId))).limit(1);
    if (!owned) return NextResponse.json({ error: "Proposal not found." }, { status: 404 });
    if (owned.status !== "submitted") return NextResponse.json({ error: "This proposal has already been reviewed." }, { status: 409 });
    if (parsed.data.status === "accepted") {
      const result = await db.execute(sql`
        WITH candidate AS (
          SELECT p.id, p.job_id, p.creator_id FROM proposals p JOIN jobs j ON j.id = p.job_id
          WHERE p.id = ${id} AND j.client_id = ${clientId} AND p.status = 'submitted' AND j.status = 'open'
        ), claimed_job AS (
          UPDATE jobs j SET status = 'filled', updated_at = now()
          FROM candidate c WHERE j.id = c.job_id AND j.status = 'open' RETURNING j.id
        ), accepted AS (
          UPDATE proposals p SET status = 'accepted'
          FROM candidate c JOIN claimed_job cj ON cj.id = c.job_id
          WHERE p.id = c.id AND p.status = 'submitted' RETURNING p.id, p.job_id, p.creator_id
        ), rejected AS (
          UPDATE proposals p SET status = 'rejected'
          FROM accepted a WHERE p.job_id = a.job_id AND p.id <> a.id AND p.status = 'submitted'
          RETURNING p.creator_id
        ), conversation_created AS (
          INSERT INTO conversations (job_id, participant_ids)
          SELECT a.job_id, jsonb_build_array(${clientId}::text, a.creator_id::text) FROM accepted a
          ON CONFLICT (job_id) DO NOTHING RETURNING id
        ), notification_insert AS (
          INSERT INTO notifications (user_id, type, title, body, href)
          SELECT a.creator_id, 'proposal_update', 'Your proposal was accepted',
            'The client selected your proposal. You can now coordinate in your inbox.', '/inbox' FROM accepted a
          UNION ALL
          SELECT r.creator_id, 'proposal_update', 'This brief has been filled',
            'The client selected another creator for this project.', '/workspace' FROM rejected r
          RETURNING id
        )
        SELECT id, job_id AS "jobId", creator_id AS "creatorId" FROM accepted
      `);
      const accepted = result.rows[0] as { id: string; jobId: string; creatorId: string } | undefined;
      if (!accepted) return NextResponse.json({ error: "This brief has already been filled or closed, or the proposal was reviewed." }, { status: 409 });
      return NextResponse.json({ proposal: { ...accepted, status: "accepted" } });
    }
    const result = await db.execute(sql`
      WITH declined AS (
        UPDATE proposals p SET status = 'rejected' FROM jobs j
        WHERE p.id = ${id} AND p.job_id = j.id AND j.client_id = ${clientId} AND p.status = 'submitted'
        RETURNING p.id, p.job_id, p.creator_id
      ), notification_insert AS (
        INSERT INTO notifications (user_id, type, title, body, href)
        SELECT creator_id, 'proposal_update', 'Your proposal was declined',
          'The client reviewed your proposal.', '/inbox' FROM declined RETURNING id
      )
      SELECT id, job_id AS "jobId", creator_id AS "creatorId" FROM declined
    `);
    const declined = result.rows[0] as { id: string; jobId: string; creatorId: string } | undefined;
    if (!declined) return NextResponse.json({ error: "Proposal was already reviewed." }, { status: 409 });
    return NextResponse.json({ proposal: { ...declined, status: "rejected" } });
  } catch (error) {
    console.error("Proposal review failed", error);
    return NextResponse.json({ error: "Could not update proposal." }, { status: 500 });
  }
}
