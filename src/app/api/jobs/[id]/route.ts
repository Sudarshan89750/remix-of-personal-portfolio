import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { getSessionUserId } from "@/lib/member-auth";

const input = z.object({ status: z.enum(["closed", "open"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = getSessionUserId(request);
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await params;
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid brief status." }, { status: 400 });

  try {
    const [job] = await db.select().from(jobs)
      .where(and(eq(jobs.id, id), eq(jobs.clientId, userId))).limit(1);
    if (!job) return NextResponse.json({ error: "Brief not found." }, { status: 404 });
    if (job.status === "filled") {
      return NextResponse.json({ error: "A filled brief cannot be reopened or closed." }, { status: 409 });
    }
    if (job.status !== "open" && parsed.data.status === "open" && job.status !== "closed") {
      return NextResponse.json({ error: "This brief cannot be reopened." }, { status: 409 });
    }
    const [updated] = await db.update(jobs)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(and(eq(jobs.id, id), eq(jobs.clientId, userId), eq(jobs.status, job.status)))
      .returning();
    if (!updated) return NextResponse.json({ error: "Brief status changed. Refresh and try again." }, { status: 409 });
    return NextResponse.json({ job: updated });
  } catch (error) {
    console.error("Brief status update failed", error);
    return NextResponse.json({ error: "Could not update this brief." }, { status: 500 });
  }
}
