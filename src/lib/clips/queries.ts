import "server-only";
import { desc, eq, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { isCitySlug } from "@/lib/cities";

const { clips, users, games } = schema;

const cols = {
  clip: clips,
  user: { id: users.id, displayName: users.displayName, avatarColor: users.avatarColor, city: users.city },
  game: { id: games.id, title: games.title },
};

function base() {
  return db
    .select(cols)
    .from(clips)
    .innerJoin(users, eq(clips.userId, users.id))
    .leftJoin(games, eq(clips.gameId, games.id));
}

export type ClipRow = ReturnType<typeof listClips>[number];

export function listClips({ city, sort }: { city?: string; sort?: string }, limit = 60) {
  const q = base();
  const filtered = city && isCitySlug(city) ? q.where(eq(users.city, city)) : q;
  return filtered
    .orderBy(sort === "views" ? desc(clips.views) : desc(clips.createdAt))
    .limit(limit)
    .all();
}

export function getClip(id: string) {
  return base().where(eq(clips.id, id)).get();
}

export function relatedClips(id: string, n = 4) {
  return base().where(ne(clips.id, id)).orderBy(desc(clips.views)).limit(n).all();
}

export function homeClips(n = 2) {
  return base().orderBy(desc(clips.createdAt)).limit(n).all();
}

export function bumpViews(id: string) {
  db.update(clips)
    .set({ views: sql`${clips.views} + 1` })
    .where(eq(clips.id, id))
    .run();
}

export function recentGames(n = 30) {
  return db
    .select({ id: games.id, title: games.title })
    .from(games)
    .orderBy(desc(games.startsAt))
    .limit(n)
    .all();
}

