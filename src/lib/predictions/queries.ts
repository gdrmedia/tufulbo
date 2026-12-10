import "server-only";
import { and, eq, gte, inArray, isNotNull, isNull, lte } from "drizzle-orm";
import { cache } from "react";
import { nanoid } from "nanoid";
import { db, schema } from "@/db";
import { liveStateOf, type LiveState } from "./live-state";
import { ensureSchedule } from "./schedule";
import { matchLength, simulate, winnerOf } from "./sim";
import type { Match, Prediction } from "@/db/schema/predictions";

const MIN = 60_000;
const DAY = 24 * 60 * MIN;
const { matches, predictions, users } = schema;
const SETTLE_EVERY = 60_000;
const g = globalThis as unknown as { __tfSettleCheck?: number };

/**
 * Points rules (documented here, used by settlement):
 *  - Wrong pick: 0.
 *  - Right pick: 3 points.
 *  - Pre-kickoff bonus: +2 (picked before the match started).
 *  - Early live bonus: +1 (picked live, before minute 45).
 *  So a right pre-match pick is worth 5, an early live pick 4, a late live pick 3.
 */
export function pointsFor(pickedAtMinute: number): number {
  if (pickedAtMinute <= 0) return 5;
  if (pickedAtMinute < 45) return 4;
  return 3;
}

/** Settle finished matches. Safe to call often; it only touches unsettled finished matches. */
export function settleFinished(now: number = Date.now()): void {
  const candidates = db
    .select()
    .from(matches)
    .where(and(isNull(matches.settledAt), lte(matches.kickoffAt, new Date(now - 60 * MIN))))
    .all();
  for (const m of candidates) {
    const st = simulate(m, now);
    if (st.status !== "finished") continue;
    const endedAt = new Date(m.kickoffAt.getTime() + matchLength(m) * MIN);
    const result = winnerOf(st.homeScore, st.awayScore);
    db.transaction((tx) => {
      const res = tx
        .update(matches)
        .set({ finalHome: st.homeScore, finalAway: st.awayScore, settledAt: endedAt })
        .where(and(eq(matches.id, m.id), isNull(matches.settledAt)))
        .run();
      if (res.changes === 0) return; // another request settled it first
      const pending = tx
        .select()
        .from(predictions)
        .where(and(eq(predictions.matchId, m.id), eq(predictions.status, "pending")))
        .all();
      for (const p of pending) {
        const won = p.pick === result;
        tx.update(predictions)
          .set({ status: won ? "won" : "lost", points: won ? pointsFor(p.pickedAtMinute) : 0, settledAt: endedAt })
          .where(eq(predictions.id, p.id))
          .run();
      }
    });
  }
}

/** Call at the top of every read. Keeps the schedule full and settles finished matches. */
export function prepare(now: number = Date.now(), forceSettle = false): void {
  ensureSchedule(now);
  if (!forceSettle && g.__tfSettleCheck && now - g.__tfSettleCheck < SETTLE_EVERY) return;
  g.__tfSettleCheck = now;
  settleFinished(now);
}

export type MatchView = { match: Match; state: LiveState };

const view = (m: Match, now: number): MatchView => ({ match: m, state: liveStateOf(m, now) });

export function getMatchViews(now: number = Date.now()) {
  prepare(now);
  const rows = db
    .select()
    .from(matches)
    .where(and(gte(matches.kickoffAt, new Date(now - 7 * DAY)), lte(matches.kickoffAt, new Date(now + 24 * 60 * MIN))))
    .orderBy(matches.kickoffAt)
    .all();
  const all = rows.map((m) => view(m, now));
  return {
    live: all.filter((v) => v.state.status === "live" || v.state.status === "halftime"),
    upcoming: all.filter((v) => v.state.status === "scheduled"),
    results: all.filter((v) => v.state.status === "finished").reverse(),
  };
}

export function getMatchView(id: string, now: number = Date.now()): MatchView | null {
  prepare(now, true); // the detail page always settles, so a finished match shows its result at once
  const m = db.select().from(matches).where(eq(matches.id, id)).get();
  return m ? view(m, now) : null;
}

/** States for specific ids, or every live match when no ids are given. */
export function getLiveStates(ids: string[] | null, now: number = Date.now()): LiveState[] {
  prepare(now);
  const rows = ids?.length
    ? db.select().from(matches).where(inArray(matches.id, ids)).all()
    : db
        .select()
        .from(matches)
        .where(and(gte(matches.kickoffAt, new Date(now - 125 * MIN)), lte(matches.kickoffAt, new Date(now))))
        .all();
  const states = rows.map((m) => liveStateOf(m, now));
  return ids?.length ? states : states.filter((s) => s.status === "live" || s.status === "halftime");
}

export function getUserPicks(userId: string, matchIds: string[]): Map<string, Prediction> {
  if (!matchIds.length) return new Map();
  const rows = db
    .select()
    .from(predictions)
    .where(and(eq(predictions.userId, userId), inArray(predictions.matchId, matchIds)))
    .all();
  return new Map(rows.map((p) => [p.matchId, p]));
}

export function getPickSplit(matchId: string) {
  const rows = db.select({ pick: predictions.pick }).from(predictions).where(eq(predictions.matchId, matchId)).all();
  const count = { home: 0, draw: 0, away: 0 };
  for (const r of rows) if (r.pick in count) count[r.pick as keyof typeof count]++;
  const total = rows.length;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  return { total, count, pct: { home: pct(count.home), draw: pct(count.draw), away: pct(count.away) } };
}

// ---------- Stats ----------

export type UserStats = {
  userId: string;
  points: number;
  weekPoints: number;
  won: number;
  lost: number;
  settled: number;
  /** 0-100 */
  accuracy: number;
  currentStreak: number;
  bestStreak: number;
};

/** Stats for every user. Cached per request. */
export function getAllStats(now: number = Date.now()): Map<string, UserStats> {
  void now;
  return allStatsCached();
}

const allStatsCached = cache((): Map<string, UserStats> => {
  const now = Date.now();
  const rows = db
    .select({
      userId: predictions.userId,
      status: predictions.status,
      points: predictions.points,
      settledAt: predictions.settledAt,
      kickoffAt: matches.kickoffAt,
    })
    .from(predictions)
    .innerJoin(matches, eq(predictions.matchId, matches.id))
    .where(isNotNull(predictions.settledAt))
    .orderBy(matches.kickoffAt)
    .all();
  const weekStart = now - 7 * DAY;
  const map = new Map<string, UserStats>();
  for (const r of rows) {
    let s = map.get(r.userId);
    if (!s) {
      s = {
        userId: r.userId,
        points: 0,
        weekPoints: 0,
        won: 0,
        lost: 0,
        settled: 0,
        accuracy: 0,
        currentStreak: 0,
        bestStreak: 0,
      };
      map.set(r.userId, s);
    }
    s.settled++;
    s.points += r.points;
    if (r.settledAt && r.settledAt.getTime() >= weekStart) s.weekPoints += r.points;
    if (r.status === "won") {
      s.won++;
      s.currentStreak++;
      s.bestStreak = Math.max(s.bestStreak, s.currentStreak);
    } else {
      s.lost++;
      s.currentStreak = 0;
    }
  }
  for (const s of map.values()) s.accuracy = s.settled ? Math.round((s.won / s.settled) * 100) : 0;
  return map;
});

export function emptyStats(userId: string): UserStats {
  return {
    userId,
    points: 0,
    weekPoints: 0,
    won: 0,
    lost: 0,
    settled: 0,
    accuracy: 0,
    currentStreak: 0,
    bestStreak: 0,
  };
}

export type LeaderRow = {
  rank: number;
  user: { id: string; displayName: string; avatarColor: string };
  points: number;
  currentStreak: number;
  accuracy: number;
};

export function getLeaderboard(range: "week" | "all", limit = 8, now: number = Date.now()): LeaderRow[] {
  const stats = getAllStats(now);
  const pts = (s: UserStats) => (range === "week" ? s.weekPoints : s.points);
  const ranked = [...stats.values()]
    .filter((s) => pts(s) > 0)
    .sort((a, b) => pts(b) - pts(a) || b.currentStreak - a.currentStreak || b.accuracy - a.accuracy);
  const top = ranked.slice(0, limit);
  const people = top.length
    ? db
        .select({ id: users.id, displayName: users.displayName, avatarColor: users.avatarColor })
        .from(users)
        .where(inArray(users.id, top.map((s) => s.userId)))
        .all()
    : [];
  const byId = new Map(people.map((u) => [u.id, u]));
  return top.flatMap((s, i) => {
    const user = byId.get(s.userId);
    return user ? [{ rank: i + 1, user, points: pts(s), currentStreak: s.currentStreak, accuracy: s.accuracy }] : [];
  });
}

/** The user with the longest current win streak, and whether they are #1 by points this week. */
export function getTopStreak(now: number = Date.now()) {
  const stats = getAllStats(now);
  const all = [...stats.values()];
  const best = [...all]
    .filter((s) => s.currentStreak > 0)
    .sort((a, b) => b.currentStreak - a.currentStreak || b.weekPoints - a.weekPoints)[0];
  if (!best) return null;
  const topWeek = [...all].filter((s) => s.weekPoints > 0).sort((a, b) => b.weekPoints - a.weekPoints)[0];
  const user = db
    .select({ id: users.id, displayName: users.displayName, avatarColor: users.avatarColor })
    .from(users)
    .where(eq(users.id, best.userId))
    .get();
  if (!user) return null;
  return { user, streak: best.currentStreak, isTopPredictor: topWeek?.userId === best.userId };
}

export function getUserStats(userId: string, now: number = Date.now()): UserStats & { weekRank: number | null } {
  const stats = getAllStats(now);
  const mine = stats.get(userId) ?? emptyStats(userId);
  const ranked = [...stats.values()].filter((s) => s.weekPoints > 0).sort((a, b) => b.weekPoints - a.weekPoints);
  const idx = ranked.findIndex((s) => s.userId === userId);
  return { ...mine, weekRank: idx >= 0 ? idx + 1 : null };
}

export function savePick(userId: string, m: Match, pick: "home" | "draw" | "away", minute: number) {
  const existing = db
    .select()
    .from(predictions)
    .where(and(eq(predictions.userId, userId), eq(predictions.matchId, m.id)))
    .get();
  if (existing) {
    if (existing.status !== "pending" || existing.pick === pick) return;
    db.update(predictions).set({ pick, pickedAtMinute: minute }).where(eq(predictions.id, existing.id)).run();
    return;
  }
  db.insert(predictions)
    .values({ id: nanoid(), userId, matchId: m.id, pick, status: "pending", points: 0, pickedAtMinute: minute, createdAt: new Date() })
    .run();
}
