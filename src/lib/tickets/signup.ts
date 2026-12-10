import { and, count, eq, gte } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, schema } from "@/db";

/**
 * Called by signIn when a new user is created.
 * - Gives the new user exactly 1 free entry in the active giveaway.
 * - If `refCode` belongs to another user, records the referral and gives that user 1 entry
 *   (once per referred user, never for self-referral).
 * SQLite treats NULLs as distinct in unique constraints, so we guard in code.
 */
const MAX_REFERRALS_PER_DAY = 10;
const MAX_REFERRALS_TOTAL = 50;

export function onUserCreated(userId: string, refCode?: string | null) {
  const now = new Date();
  const found = db.select().from(schema.giveaways).where(eq(schema.giveaways.active, true)).get();
  // Entries only count while the giveaway is running.
  const giveaway =
    found && found.startsAt.getTime() <= now.getTime() && now.getTime() < found.endsAt.getTime() ? found : undefined;
  const E = schema.giveawayEntries;
  if (giveaway) {
    const has = db
      .select({ id: E.id })
      .from(E)
      .where(and(eq(E.giveawayId, giveaway.id), eq(E.userId, userId), eq(E.source, "signup")))
      .get();
    if (!has) {
      db.insert(E).values({ id: nanoid(), giveawayId: giveaway.id, userId, source: "signup", createdAt: now }).run();
    }
  }
  if (!refCode) return;
  const referrer = db.select().from(schema.users).where(eq(schema.users.referralCode, refCode)).get();
  if (!referrer || referrer.id === userId) return;
  const already = db.select().from(schema.referrals).where(eq(schema.referrals.referredId, userId)).get();
  if (already) return;
  db.insert(schema.referrals)
    .values({ id: nanoid(), referrerId: referrer.id, referredId: userId, createdAt: now })
    .onConflictDoNothing()
    .run();
  if (giveaway) {
    const mine = and(eq(E.giveawayId, giveaway.id), eq(E.userId, referrer.id), eq(E.source, "referral"));
    const total = db.select({ n: count() }).from(E).where(mine).get()?.n ?? 0;
    const today = db
      .select({ n: count() })
      .from(E)
      .where(and(mine, gte(E.createdAt, new Date(now.getTime() - 86_400_000))))
      .get()?.n ?? 0;
    if (total >= MAX_REFERRALS_TOTAL || today >= MAX_REFERRALS_PER_DAY) return;
    const exists = db
      .select({ id: E.id })
      .from(E)
      .where(and(eq(E.giveawayId, giveaway.id), eq(E.source, "referral"), eq(E.referredUserId, userId)))
      .get();
    if (!exists) {
      db.insert(E)
        .values({
          id: nanoid(),
          giveawayId: giveaway.id,
          userId: referrer.id,
          source: "referral",
          referredUserId: userId,
          createdAt: now,
        })
        .run();
    }
  }
}
