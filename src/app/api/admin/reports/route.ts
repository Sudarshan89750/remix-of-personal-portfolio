import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { moderationReports, users } from "@/db/schema";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { consumeRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  if (!verifyAdminAuth(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const reports = await db.select({
      id: moderationReports.id, reason: moderationReports.reason, details: moderationReports.details,
      status: moderationReports.status, createdAt: moderationReports.createdAt,
      reporterEmail: users.email, targetUserId: moderationReports.targetUserId, jobId: moderationReports.jobId,
    }).from(moderationReports).innerJoin(users, eq(moderationReports.reporterId, users.id))
      .orderBy(desc(moderationReports.createdAt)).limit(200);
    return NextResponse.json({ reports });
  } catch (error) { console.error("Moderation queue failed", error); return NextResponse.json({ error: "Could not load reports." }, { status: 500 }); }
}

export async function PATCH(request: Request) {
  if (!verifyAdminAuth(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await consumeRateLimit(request, "admin-moderation-update", 120, 3600))) return NextResponse.json({ error: "Too many moderation updates." }, { status: 429 });
  const parsed = z.object({ id: z.string().uuid(), status: z.enum(["reviewing", "resolved", "dismissed"]) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid moderation update." }, { status: 400 });
  const [report] = await db.update(moderationReports).set({ status: parsed.data.status, reviewedAt: new Date() })
    .where(eq(moderationReports.id, parsed.data.id)).returning({ id: moderationReports.id, status: moderationReports.status });
  if (!report) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  return NextResponse.json({ report });
}
