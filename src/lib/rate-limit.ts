import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { authRateLimits } from "@/db/schema";

/** Shared atomic rate limiting backed by Postgres. */
export async function consumeRateLimit(request: Request, scope: string, maximum: number, windowSeconds: number): Promise<boolean> {
  const secret = process.env.AUTH_SECRET || process.env.ADMIN_SALT || "";
  if (secret.length < 32) return false;
  const forwarded = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = createHmac("sha256", secret).update(scope + ":" + forwarded).digest("hex");
  const resetAt = new Date(Date.now() + windowSeconds * 1000);
  const [bucket] = await db.insert(authRateLimits).values({ key, count: 1, resetAt })
    .onConflictDoUpdate({ target: authRateLimits.key, set: {
      count: sql`CASE WHEN ${authRateLimits.resetAt} <= now() THEN 1 ELSE ${authRateLimits.count} + 1 END`,
      resetAt: sql`CASE WHEN ${authRateLimits.resetAt} <= now() THEN ${resetAt} ELSE ${authRateLimits.resetAt} END`,
    } }).returning({ count: authRateLimits.count });
  if (bucket?.count === 1) await db.delete(authRateLimits).where(lt(authRateLimits.resetAt, new Date()));
  return Boolean(bucket && bucket.count <= maximum);
}