import { sqliteTable, text, integer, real, primaryKey, index } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const games = sqliteTable(
  "games",
  {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  venue: text("venue").notNull(),
  address: text("address"),
  city: text("city").notNull(), // city slug
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
  durationMin: integer("duration_min").notNull().default(90),
  format: text("format").notNull(), // "5v5" | "6v6" | "7v7" | "8v8" | "11v11"
  capacity: integer("capacity").notNull(),
  skill: text("skill").notNull(), // "all" | "beginner" | "intermediate" | "advanced"
  priceCents: integer("price_cents").notNull().default(0),
  notes: text("notes"),
  highlighted: integer("highlighted", { mode: "boolean" }).notNull().default(false),
  hostId: text("host_id")
    .notNull()
    .references(() => users.id),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("games_starts_at").on(t.startsAt)],
);

export const gameParticipants = sqliteTable(
  "game_participants",
  {
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    joinedAt: integer("joined_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.gameId, t.userId] }), index("game_participants_user").on(t.userId)],
);

export type Game = typeof games.$inferSelect;
