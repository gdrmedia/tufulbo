import "server-only";
import { and, asc, desc, eq, gt, inArray, or, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, schema } from "@/db";
import { getCity, CITIES } from "@/lib/cities";
import { rateLimit } from "@/lib/rate-limit";
import type { SessionUser } from "@/lib/session";
import type { ChatMessage } from "./types";

export type Room = typeof schema.chatRooms.$inferSelect;

/** Find a room by key. Creates general, city and game rooms when they are missing. Never creates DM rooms. */
export function getOrCreateRoom(key: string): Room | null {
  const R = schema.chatRooms;
  const found = db.select().from(R).where(eq(R.key, key)).get();
  if (found) return found;
  let type: string;
  let name: string;
  if (key === "general") {
    type = "general";
    name = "General";
  } else if (key.startsWith("city:")) {
    const city = getCity(key.slice(5));
    if (!city) return null;
    type = "city";
    name = city.name;
  } else if (key.startsWith("game:")) {
    const game = db.select().from(schema.games).where(eq(schema.games.id, key.slice(5))).get();
    if (!game) return null;
    type = "game";
    name = game.title;
  } else if (key.startsWith("dm:")) {
    // DM rooms are created only by messageSeller (marketplace). Never on demand.
    return null;
  } else return null;
  const row = { id: nanoid(), type, key, name, createdAt: new Date() };
  db.insert(R).values(row).onConflictDoNothing().run();
  const room = db.select().from(R).where(eq(R.key, key)).get() ?? null;
  return room;
}

function isMember(roomId: string, userId: string) {
  const M = schema.chatMembers;
  return !!db.select().from(M).where(and(eq(M.roomId, roomId), eq(M.userId, userId))).get();
}

function gameAccess(key: string, userId: string) {
  const gameId = key.slice(5);
  const game = db.select({ hostId: schema.games.hostId }).from(schema.games).where(eq(schema.games.id, gameId)).get();
  if (!game) return false;
  if (game.hostId === userId) return true;
  const P = schema.gameParticipants;
  return !!db.select().from(P).where(and(eq(P.gameId, gameId), eq(P.userId, userId))).get();
}

export function canRead(room: Room, user: SessionUser | null): boolean {
  if (room.type === "general") return true;
  if (!user) return false;
  if (room.type === "dm") return isMember(room.id, user.id) || room.key.split(":").slice(1).includes(user.id);
  return true;
}

export function canWrite(room: Room, user: SessionUser | null): boolean {
  if (!user) return false;
  if (room.type === "dm") return isMember(room.id, user.id);
  if (room.type === "game") return gameAccess(room.key, user.id);
  return true;
}

const rowid = schema.messages.seq;

function select() {
  const M = schema.messages;
  return db
    .select({
      id: M.id,
      cursor: rowid,
      userId: M.userId,
      name: schema.users.displayName,
      color: schema.users.avatarColor,
      body: M.body,
      createdAt: M.createdAt,
    })
    .from(M)
    .innerJoin(schema.users, eq(M.userId, schema.users.id));
}

function toMsg(r: { id: string; cursor: number; userId: string; name: string; color: string; body: string; createdAt: Date }): ChatMessage {
  return { ...r, createdAt: r.createdAt.getTime() };
}

/** Last `limit` messages (oldest first), or messages after a cursor. */
export function getMessages(roomId: string, after?: number | null, limit = 60): ChatMessage[] {
  const M = schema.messages;
  if (after != null && Number.isFinite(after)) {
    return select()
      .where(and(eq(M.roomId, roomId), gt(rowid, after)))
      .orderBy(asc(rowid))
      .limit(200)
      .all()
      .map(toMsg);
  }
  return select()
    .where(eq(M.roomId, roomId))
    .orderBy(desc(rowid))
    .limit(limit)
    .all()
    .reverse()
    .map(toMsg);
}

type Tx = Pick<typeof db, "insert">;

/** Inserts a message with the next monotonic `seq` (assigned atomically inside the INSERT). Retries once on a seq clash. */
export function insertMessage(tx: Tx, row: { id?: string; roomId: string; userId: string; body: string; createdAt?: Date }): string {
  const id = row.id ?? nanoid();
  for (let attempt = 0; ; attempt++) {
    try {
      tx.insert(schema.messages)
        .values({
          id,
          seq: sql<number>`(SELECT COALESCE(MAX(seq), 0) + 1 FROM messages)`,
          roomId: row.roomId,
          userId: row.userId,
          body: row.body,
          createdAt: row.createdAt ?? new Date(),
        })
        .run();
      return id;
    } catch (e) {
      const code = String((e as { code?: unknown }).code);
      if (attempt >= 1 || !code.startsWith("SQLITE_CONSTRAINT")) throw e;
    }
  }
}

export function addMessage(roomId: string, userId: string, body: string): ChatMessage {
  const id = insertMessage(db, { roomId, userId, body });
  const row = select().where(eq(schema.messages.id, id)).get()!;
  return toMsg(row);
}

/** Max 5 messages per 10 seconds per user. Returns true if allowed. */
export function rateLimitOk(userId: string): boolean {
  return rateLimit("chat", userId, 5, 10_000);
}

export type RoomListItem = { key: string; name: string; kind: "general" | "city" | "game" | "dm"; subtitle?: string };

export function listRooms(user: SessionUser | null): RoomListItem[] {
  const out: RoomListItem[] = [{ key: "general", name: "General", kind: "general" }];
  for (const c of CITIES) out.push({ key: `city:${c.slug}`, name: c.name, kind: "city" });
  if (!user) return out;

  const G = schema.games;
  const P = schema.gameParticipants;
  const joined = db.select({ id: P.gameId }).from(P).where(eq(P.userId, user.id)).all().map((r) => r.id);
  const cutoff = new Date(Date.now() - 24 * 3600_000);
  const games = db
    .select({ id: G.id, title: G.title })
    .from(G)
    .where(and(or(eq(G.hostId, user.id), joined.length ? inArray(G.id, joined) : sql`0`), gt(G.startsAt, cutoff)))
    .orderBy(asc(G.startsAt))
    .all();
  for (const g of games) out.push({ key: `game:${g.id}`, name: g.title, kind: "game", subtitle: "Game chat" });

  const M = schema.chatMembers;
  const R = schema.chatRooms;
  const dms = db
    .select({ key: R.key, id: R.id })
    .from(M)
    .innerJoin(R, eq(M.roomId, R.id))
    .where(and(eq(M.userId, user.id), eq(R.type, "dm")))
    .all();
  for (const d of dms) {
    const otherId = d.key.split(":").slice(1).find((x) => x !== user.id);
    const other = otherId ? db.select().from(schema.users).where(eq(schema.users.id, otherId)).get() : null;
    out.push({ key: d.key, name: other?.displayName ?? "Direct message", kind: "dm", subtitle: "Direct message" });
  }
  return out;
}

export function roomTitle(room: Room, user: SessionUser | null): string {
  if (room.type !== "dm" || !user) return room.name;
  const otherId = room.key.split(":").slice(1).find((x) => x !== user.id);
  const other = otherId ? db.select().from(schema.users).where(eq(schema.users.id, otherId)).get() : null;
  return other?.displayName ?? room.name;
}

/** Listing a DM room is about (for the "About:" line in the chat header). */
export function roomListing(room: Room): { id: string; title: string } | null {
  if (room.type !== "dm" || !room.listingId) return null;
  return db.select({ id: schema.listings.id, title: schema.listings.title }).from(schema.listings).where(eq(schema.listings.id, room.listingId)).get() ?? null;
}
