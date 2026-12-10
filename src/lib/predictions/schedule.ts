import "server-only";
import { and, gte, lte } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, schema } from "@/db";
import { LEAGUES, type Club } from "./teams";
import { simulate } from "./sim";

const MIN = 60_000;
const HOUR = 60 * MIN;
const CHECK_EVERY = 60_000;
const HORIZON = 12 * HOUR; // keep matches scheduled this far ahead
const MIN_LIVE_OR_SOON = 3;
const MIN_UPCOMING_24H = 6;

const g = globalThis as unknown as { __tfPredCheck?: number };

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function pickLeague() {
  const total = LEAGUES.reduce((n, l) => n + l.weight, 0);
  let r = Math.random() * total;
  for (const l of LEAGUES) {
    r -= l.weight;
    if (r <= 0) return l;
  }
  return LEAGUES[0];
}

/**
 * Makes sure there are always matches live, about to start, and coming up.
 * Idempotent: it only adds matches when a count is short. Cheap: runs at most once a minute.
 */
export function ensureSchedule(now: number = Date.now(), force = false): void {
  if (!force && g.__tfPredCheck && now - g.__tfPredCheck < CHECK_EVERY) return;
  g.__tfPredCheck = now;

  const { matches } = schema;
  const nearby = db
    .select()
    .from(matches)
    .where(and(gte(matches.kickoffAt, new Date(now - 4 * HOUR)), lte(matches.kickoffAt, new Date(now + 48 * HOUR))))
    .all();

  // Busy times per team (ms of kickoff) so one club does not play twice at once.
  const busy = new Map<string, number[]>();
  const mark = (name: string, at: number) => busy.set(name, [...(busy.get(name) ?? []), at]);
  for (const m of nearby) {
    mark(m.homeTeam, m.kickoffAt.getTime());
    mark(m.awayTeam, m.kickoffAt.getTime());
  }
  const free = (c: Club, at: number) => !(busy.get(c.name) ?? []).some((t) => Math.abs(t - at) < 3 * HOUR);

  const toInsert: (typeof matches.$inferInsert)[] = [];
  const create = (kickoff: number): boolean => {
    for (let tries = 0; tries < 30; tries++) {
      const league = pickLeague();
      const pool = league.clubs.filter((c) => free(c, kickoff));
      if (pool.length < 2) continue;
      const i = Math.floor(Math.random() * pool.length);
      let j = Math.floor(Math.random() * (pool.length - 1));
      if (j >= i) j++;
      const home = pool[i];
      const away = pool[j];
      mark(home.name, kickoff);
      mark(away.name, kickoff);
      toInsert.push({
        id: `m_${nanoid(10)}`,
        league: league.league,
        homeTeam: home.name,
        awayTeam: away.name,
        homeColor: home.c1,
        homeColor2: home.c2,
        awayColor: away.c1,
        awayColor2: away.c2,
        homeCode: home.code,
        awayCode: away.code,
        kickoffAt: new Date(kickoff),
        seed: Math.floor(Math.random() * 2_000_000_000),
        homeStrength: Math.round(rand(85, 120)),
        awayStrength: Math.round(rand(85, 120)),
      });
      return true;
    }
    return false;
  };

  // 1. Live now or about to start (within 30 minutes).
  const liveOrSoon = () =>
    nearby.filter((m) => simulate(m, now).status !== "finished" && m.kickoffAt.getTime() <= now + 30 * MIN).length +
    toInsert.filter((m) => m.kickoffAt.getTime() <= now + 30 * MIN).length;
  while (liveOrSoon() < MIN_LIVE_OR_SOON && toInsert.length < 10) {
    if (!create(now - rand(4, 70) * MIN)) break;
  }

  // 2. Keep a steady stream: a kickoff every 25-45 minutes out to the horizon.
  let cursor = Math.max(now, ...nearby.map((m) => m.kickoffAt.getTime()), ...toInsert.map((m) => m.kickoffAt.getTime()));
  while (cursor < now + HORIZON && toInsert.length < 60) {
    cursor += rand(25, 45) * MIN;
    create(cursor);
  }

  // 3. At least 6 upcoming in the next 24 hours.
  const upcoming = () =>
    nearby.filter((m) => m.kickoffAt.getTime() > now && m.kickoffAt.getTime() <= now + 24 * HOUR).length +
    toInsert.filter((m) => m.kickoffAt.getTime() > now && m.kickoffAt.getTime() <= now + 24 * HOUR).length;
  while (upcoming() < MIN_UPCOMING_24H && toInsert.length < 80) {
    if (!create(now + rand(10, 24 * 60) * MIN)) break;
  }

  if (toInsert.length) db.insert(matches).values(toInsert).run();
}
