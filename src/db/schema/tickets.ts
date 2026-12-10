import { sqliteTable, text, integer, unique } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const giveaways = sqliteTable("giveaways", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  prize: text("prize").notNull(),
  startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
  endsAt: integer("ends_at", { mode: "timestamp_ms" }).notNull(),
  winnerUserId: text("winner_user_id").references(() => users.id),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const giveawayEntries = sqliteTable(
  "giveaway_entries",
  {
    id: text("id").primaryKey(),
    giveawayId: text("giveaway_id")
      .notNull()
      .references(() => giveaways.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    source: text("source").notNull(), // "signup" | "referral"
    referredUserId: text("referred_user_id").references(() => users.id), // set when source = referral
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [unique().on(t.giveawayId, t.userId, t.referredUserId)],
);

export const referrals = sqliteTable(
  "referrals",
  {
    id: text("id").primaryKey(),
    referrerId: text("referrer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    referredId: text("referred_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [unique().on(t.referredId)],
);
