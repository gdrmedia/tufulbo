import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { users } from "./users";
import { games } from "./games";

export const clips = sqliteTable("clips", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  gameId: text("game_id").references(() => games.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  videoUrl: text("video_url"), // /uploads/... ; null = demo clip (poster only)
  description: text("description"),
  posterUrl: text("poster_url"), // /api/clips/file/... ; null = generated SVG poster
  durationSec: integer("duration_sec").notNull().default(0),
  views: integer("views").notNull().default(0),
  posterVariant: integer("poster_variant").notNull().default(0), // picks the SVG poster scene
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export type Clip = typeof clips.$inferSelect;
