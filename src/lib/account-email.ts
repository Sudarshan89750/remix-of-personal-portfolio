import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { emailTokens } from "@/db/schema";

export function hashEmailToken(token: string) { return createHash("sha256").update(token).digest("hex"); }
export async function issueEmailToken(userId: string, purpose: "verify_email" | "reset_password", expiresMinutes: number) {
  const token = randomBytes(32).toString("base64url");
  await db.delete(emailTokens).where(eq(emailTokens.userId, userId));
  await db.insert(emailTokens).values({ userId, tokenHash: hashEmailToken(token), purpose, expiresAt: new Date(Date.now() + expiresMinutes * 60_000) });
  return token;
}
export async function sendAccountEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error("Email delivery is not configured (RESEND_API_KEY and EMAIL_FROM).");
  const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [to], subject, html }) });
  if (!response.ok) throw new Error("Email delivery provider rejected the message.");
}
export function accountLink(path: string, token: string) { return new URL(path + "?token=" + encodeURIComponent(token), process.env.PUBLIC_SITE_URL || "http://localhost:3000").toString(); }