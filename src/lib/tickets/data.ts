import "server-only";
import { headers } from "next/headers";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";

export type GiveawayStats = {
  giveaway: typeof schema.giveaways.$inferSelect;
  ended: boolean;
  totalEntries: number;
  myEntries: number;
  myReferrals: number;
};

export function getActiveGiveaway() {
  return db.select().from(schema.giveaways).where(eq(schema.giveaways.active, true)).get() ?? null;
}

export function getStats(userId: string | null): GiveawayStats | null {
  const giveaway = getActiveGiveaway();
  if (!giveaway) return null;
  const E = schema.giveawayEntries;
  const total = db.select({ n: count() }).from(E).where(eq(E.giveawayId, giveaway.id)).get()?.n ?? 0;
  let mine = 0;
  let refs = 0;
  if (userId) {
    mine = db.select({ n: count() }).from(E).where(and(eq(E.giveawayId, giveaway.id), eq(E.userId, userId))).get()?.n ?? 0;
    refs = db.select({ n: count() }).from(schema.referrals).where(eq(schema.referrals.referrerId, userId)).get()?.n ?? 0;
  }
  return {
    giveaway,
    // Entries are open only while startsAt <= now < endsAt.
    ended: !(giveaway.startsAt.getTime() <= Date.now() && Date.now() < giveaway.endsAt.getTime()),
    totalEntries: total,
    myEntries: mine,
    myReferrals: refs,
  };
}

export function topReferrers(limit = 10) {
  const R = schema.referrals;
  const n = sql<number>`count(*)`;
  return db
    .select({
      id: schema.users.id,
      displayName: schema.users.displayName,
      avatarColor: schema.users.avatarColor,
      referrals: n,
    })
    .from(R)
    .innerJoin(schema.users, eq(R.referrerId, schema.users.id))
    .groupBy(R.referrerId)
    .orderBy(desc(n))
    .limit(limit)
    .all();
}

/**
 * Absolute origin for invite links. Uses PUBLIC_ORIGIN when set (e.g. https://tufulbo.com),
 * otherwise the Host header only. x-forwarded-host is never trusted.
 */
export async function getOrigin(): Promise<string> {
  const fixed = process.env.PUBLIC_ORIGIN?.trim().replace(/\/+$/, "");
  if (fixed && /^https?:\/\/[^/\s]+$/.test(fixed)) return fixed;
  const h = await headers();
  const host = h.get("host") ?? "localhost:3100";
  const local = host.startsWith("localhost") || host.startsWith("127.");
  return `${local ? "http" : "https"}://${host}`;
}

export function inviteUrl(origin: string, code: string) {
  return `${origin}/invite/${encodeURIComponent(code)}`;
}
