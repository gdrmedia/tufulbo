import { sqliteTable, text, integer, unique, index } from "drizzle-orm/sqlite-core";
import { users } from "./users";

// Matches are simulated. Minute and score are derived from `seed` + `kickoffAt`
// by src/lib/predictions/sim.ts (owned by the predictions feature).
export const matches = sqliteTable(
  "matches",
  {
  id: text("id").primaryKey(),
  league: text("league").notNull(), // "Liga Profesional" | "Liga MX" | "MLS"
  homeTeam: text("home_team").notNull(),
  awayTeam: text("away_team").notNull(),
  homeColor: text("home_color").notNull(), // primary hex
  homeColor2: text("home_color2").notNull(),
  awayColor: text("away_color").notNull(),
  awayColor2: text("away_color2").notNull(),
  homeCode: text("home_code").notNull(), // initials for the badge
  awayCode: text("away_code").notNull(),
  kickoffAt: integer("kickoff_at", { mode: "timestamp_ms" }).notNull(),
  seed: integer("seed").notNull(),
  // Team strength in percent (100 = average). Tilts the simulated goal rates.
  homeStrength: integer("home_strength").notNull().default(100),
  awayStrength: integer("away_strength").notNull().default(100),
  // Filled when the match is settled (lazily on read).
  finalHome: integer("final_home"),
  finalAway: integer("final_away"),
  settledAt: integer("settled_at", { mode: "timestamp_ms" }),
  },
  (t) => [index("matches_kickoff_at").on(t.kickoffAt)],
);

export const predictions = sqliteTable(
  "predictions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    matchId: text("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    pick: text("pick").notNull(), // "home" | "draw" | "away"
    status: text("status").notNull().default("pending"), // "pending" | "won" | "lost"
    points: integer("points").notNull().default(0),
    pickedAtMinute: integer("picked_at_minute").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    settledAt: integer("settled_at", { mode: "timestamp_ms" }),
  },
  (t) => [unique().on(t.userId, t.matchId), index("predictions_match_status").on(t.matchId, t.status)],
);

export type Match = typeof matches.$inferSelect;
export type Prediction = typeof predictions.$inferSelect;
