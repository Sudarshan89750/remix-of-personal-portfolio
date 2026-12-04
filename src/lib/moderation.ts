import { and, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { userBlocks } from "@/db/schema";

export async function isBlockedEitherWay(firstUserId: string, secondUserId: string) {
  const [block] = await db.select({ id: userBlocks.id }).from(userBlocks).where(or(
    and(eq(userBlocks.blockerId, firstUserId), eq(userBlocks.blockedId, secondUserId)),
    and(eq(userBlocks.blockerId, secondUserId), eq(userBlocks.blockedId, firstUserId)),
  )).limit(1);
  return Boolean(block);
}
