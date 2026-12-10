import "server-only";
import { asc, eq, gt, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { texasDayKey } from "./time";
import type { WhenFilter } from "./constants";

export type Person = { id: string; displayName: string; avatarColor: string };

export type GameSummary = typeof schema.games.$inferSelect & {
  count: number;
  people: Person[]; // earliest joiners first
  memberIds: string[];
};

export type GameFilters = { city?: string; when?: WhenFilter; format?: string };

function attachPeople(rows: (typeof schema.games.$inferSelect)[]): GameSummary[] {
  if (rows.length === 0) return [];
  const parts = db
    .select({
      gameId: schema.gameParticipants.gameId,
      joinedAt: schema.gameParticipants.joinedAt,
      id: schema.users.id,
      displayName: schema.users.displayName,
      avatarColor: schema.users.avatarColor,
    })
    .from(schema.gameParticipants)
    .innerJoin(schema.users, eq(schema.users.id, schema.gameParticipants.userId))
    .where(
      inArray(
        schema.gameParticipants.gameId,
        rows.map((r) => r.id),
      ),
    )
    .orderBy(asc(schema.gameParticipants.joinedAt))
    .all();
  const by = new Map<string, Person[]>();
  for (const p of parts) {
    const list = by.get(p.gameId) ?? [];
    list.push({ id: p.id, displayName: p.displayName, avatarColor: p.avatarColor });
    by.set(p.gameId, list);
  }
  return rows.map((g) => {
    const people = by.get(g.id) ?? [];
    return { ...g, count: people.length, people, memberIds: people.map((p) => p.id) };
  });
}

/** Upcoming (or still running) games, soonest first, highlighted one first. */
export function listUpcomingGames(filters: GameFilters = {}): GameSummary[] {
  const now = Date.now();
  // Games last at most 4 hours (form max), so anything that started earlier is over.
  let rows = db
    .select()
    .from(schema.games)
    .where(gt(schema.games.startsAt, new Date(now - 4 * 3_600_000)))
    .orderBy(asc(schema.games.startsAt))
    .all();
  rows = rows.filter((g) => g.startsAt.getTime() + g.durationMin * 60_000 > now);
  if (filters.city) rows = rows.filter((g) => g.city === filters.city);
  if (filters.format) rows = rows.filter((g) => g.format === filters.format);
  if (filters.when === "today") {
    const today = texasDayKey(now);
    rows = rows.filter((g) => texasDayKey(g.startsAt) === today);
  } else if (filters.when === "week") {
    const limit = now + 7 * 86_400_000;
    rows = rows.filter((g) => g.startsAt.getTime() < limit);
  }
  const games = attachPeople(rows);
  return games.sort((a, b) => Number(b.highlighted) - Number(a.highlighted));
}

export function getGame(id: string): (GameSummary & { host: Person | null }) | null {
  const row = db.select().from(schema.games).where(eq(schema.games.id, id)).get();
  if (!row) return null;
  const [g] = attachPeople([row]);
  const host = db
    .select({ id: schema.users.id, displayName: schema.users.displayName, avatarColor: schema.users.avatarColor })
    .from(schema.users)
    .where(eq(schema.users.id, row.hostId))
    .get();
  return { ...g, host: host ?? null };
}
