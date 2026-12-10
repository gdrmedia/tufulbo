// Pure, deterministic match simulator. No I/O, no clock reads: callers pass `now`.
// 1 match minute = 1 real minute. Halftime lasts 15 real minutes.

export type MatchStatus = "scheduled" | "live" | "halftime" | "finished";
export type Side = "home" | "away";

export type SimMatch = {
  seed: number;
  kickoffAt: Date | number;
  homeStrength?: number | null;
  awayStrength?: number | null;
  /** When set (settled matches), the goal counts are forced to these. */
  finalHome?: number | null;
  finalAway?: number | null;
};

export type SimGoal = {
  side: Side;
  /** Match clock when the goal fell, in minutes (0-90+). */
  clock: number;
  /** Minutes since kickoff, halftime included. */
  elapsed: number;
  /** "23'", "45+2'", "90+4'" */
  label: string;
};

export type SimState = {
  status: MatchStatus;
  /** Match minute as a number (1-90; 45 at halftime; 90 at full time; 0 before kickoff). */
  minute: number;
  /** "67'", "45+2'", "HT", "FT" or "" */
  label: string;
  /** Match clock in minutes (float). */
  clock: number;
  homeScore: number;
  awayScore: number;
  /** Goals that have happened so far. */
  events: SimGoal[];
};

/** Picks lock when the match clock reaches this minute. */
export const LOCK_MINUTE = 75;
export const HALFTIME_MIN = 15;

export function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function poisson(rng: () => number, lambda: number): number {
  const limit = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= rng();
  } while (p > limit && k < 12);
  return k - 1;
}

export function clockLabel(clock: number): string {
  if (clock < 45) return `${Math.floor(clock) + 1}'`;
  if (clock < 90) return `${Math.floor(clock) + 1}'`;
  return `90+${Math.floor(clock - 90) + 1}'`;
}

/** Label for a goal, given the half it fell in (first-half stoppage shows as 45+n). */
function goalLabel(half: 1 | 2, clock: number): string {
  if (half === 1 && clock >= 45) return `45+${Math.floor(clock - 45) + 1}'`;
  return clockLabel(clock);
}

type Plan = {
  stoppage1: number;
  stoppage2: number;
  /** Elapsed minutes when the first half ends. */
  firstHalfEnd: number;
  /** Elapsed minutes when the second half starts. */
  secondHalfStart: number;
  /** Elapsed minutes at full time. */
  total: number;
  goals: SimGoal[];
};

export function planMatch(m: SimMatch): Plan {
  const rng = mulberry32((m.seed ^ 0x9e3779b9) >>> 0);
  const stoppage1 = 1 + Math.floor(rng() * 4); // 1-4
  const stoppage2 = 2 + Math.floor(rng() * 5); // 2-6
  const hs = (m.homeStrength ?? 100) / 100;
  const as = (m.awayStrength ?? 100) / 100;
  const lambdaHome = 1.5 * Math.sqrt(hs / as);
  const lambdaAway = 1.2 * Math.sqrt(as / hs);
  let nHome = poisson(rng, lambdaHome);
  let nAway = poisson(rng, lambdaAway);
  if (m.finalHome != null && m.finalAway != null) {
    nHome = m.finalHome;
    nAway = m.finalAway;
  }
  const firstHalfEnd = 45 + stoppage1;
  const secondHalfStart = firstHalfEnd + HALFTIME_MIN;
  const total = secondHalfStart + 45 + stoppage2;
  const goals: SimGoal[] = [];
  const add = (side: Side, n: number) => {
    for (let i = 0; i < n; i++) {
      const half: 1 | 2 = rng() < 0.46 ? 1 : 2;
      const clock = half === 1 ? rng() * (45 + stoppage1) : 45 + rng() * (45 + stoppage2);
      const elapsed = half === 1 ? clock : clock + HALFTIME_MIN + stoppage1;
      goals.push({ side, clock, elapsed, label: goalLabel(half, clock) });
    }
  };
  add("home", nHome);
  add("away", nAway);
  goals.sort((a, b) => a.elapsed - b.elapsed);
  return { stoppage1, stoppage2, firstHalfEnd, secondHalfStart, total, goals };
}

/** Total real minutes from kickoff to full time. */
export function matchLength(m: SimMatch): number {
  return planMatch(m).total;
}

export function simulate(m: SimMatch, now: number | Date): SimState {
  const plan = planMatch(m);
  const nowMs = typeof now === "number" ? now : now.getTime();
  const kick = typeof m.kickoffAt === "number" ? m.kickoffAt : m.kickoffAt.getTime();
  const e = (nowMs - kick) / 60_000;

  let status: MatchStatus;
  let clock: number;
  let minute: number;
  let label: string;
  if (e < 0) {
    status = "scheduled";
    clock = 0;
    minute = 0;
    label = "";
  } else if (e < plan.firstHalfEnd) {
    status = "live";
    clock = e;
    minute = Math.min(Math.floor(e) + 1, 45);
    label = e < 45 ? `${minute}'` : `45+${Math.floor(e - 45) + 1}'`;
  } else if (e < plan.secondHalfStart) {
    status = "halftime";
    clock = 45;
    minute = 45;
    label = "HT";
  } else if (e < plan.total) {
    status = "live";
    clock = e - HALFTIME_MIN - plan.stoppage1;
    minute = Math.min(Math.floor(clock) + 1, 90);
    label = clockLabel(clock);
  } else {
    status = "finished";
    clock = 90 + plan.stoppage2;
    minute = 90;
    label = "FT";
  }
  const events = plan.goals.filter((g) => g.elapsed <= e);
  return {
    status,
    minute,
    label,
    clock,
    homeScore: events.filter((g) => g.side === "home").length,
    awayScore: events.filter((g) => g.side === "away").length,
    events,
  };
}

/** True when picks are closed: finished, or the second-half clock is at minute 75 or later. */
export function isLocked(s: Pick<SimState, "status" | "clock">): boolean {
  return s.status === "finished" || (s.status === "live" && s.clock >= LOCK_MINUTE);
}

export function winnerOf(home: number, away: number): "home" | "draw" | "away" {
  return home > away ? "home" : home < away ? "away" : "draw";
}
