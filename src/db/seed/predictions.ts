import { schema } from "../index";
import { type SeedDB, DAY, HOUR, MIN, ago, fromNow, uid } from "./util";
import { SEED_USERS } from "./users";

type T = { name: string; code: string; c1: string; c2: string };

// Generated badge colors only. No real crests or logos.
const TEAMS: Record<string, T> = {
  boca: { name: "Boca Juniors", code: "BJ", c1: "#103f91", c2: "#f7c600" },
  river: { name: "River Plate", code: "RP", c1: "#e30613", c2: "#ffffff" },
  racing: { name: "Racing Club", code: "RC", c1: "#6cb4ee", c2: "#ffffff" },
  indep: { name: "Independiente", code: "CAI", c1: "#d7141a", c2: "#ffffff" },
  sanlorenzo: { name: "San Lorenzo", code: "SL", c1: "#1a2b6d", c2: "#c8102e" },
  velez: { name: "Velez", code: "VS", c1: "#ffffff", c2: "#0b3a8c" },
  america: { name: "Club America", code: "AME", c1: "#ffd200", c2: "#0a2a66" },
  chivas: { name: "Chivas", code: "CHI", c1: "#c8102e", c2: "#ffffff" },
  tigres: { name: "Tigres", code: "TIG", c1: "#f7a600", c2: "#0a2a66" },
  cruzazul: { name: "Cruz Azul", code: "CAZ", c1: "#1d4fa3", c2: "#ffffff" },
  austin: { name: "Austin FC", code: "ATX", c1: "#00b140", c2: "#111111" },
  dallas: { name: "FC Dallas", code: "FCD", c1: "#c8102e", c2: "#1f3a8a" },
  dynamo: { name: "Houston Dynamo", code: "HOU", c1: "#ff6b00", c2: "#101820" },
  sanjose: { name: "San Jose Quakes", code: "SJ", c1: "#0067b1", c2: "#111111" },
};

type M = {
  id: string;
  league: string;
  home: keyof typeof TEAMS;
  away: keyof typeof TEAMS;
  /** kickoff relative to now, in minutes (negative = already started) */
  offsetMin: number;
  seed: number;
  final?: [number, number];
};

const MATCHES: M[] = [
  // Live now
  { id: "m_boca_river", league: "Liga Profesional", home: "boca", away: "river", offsetMin: -55, seed: 1101 },
  { id: "m_racing_indep", league: "Liga Profesional", home: "racing", away: "indep", offsetMin: -28, seed: 2202 },
  { id: "m_america_chivas", league: "Liga MX", home: "america", away: "chivas", offsetMin: -70, seed: 3303 },
  { id: "m_austin_dallas", league: "MLS", home: "austin", away: "dallas", offsetMin: -12, seed: 4404 },
  // Upcoming
  { id: "m_sanlorenzo_velez", league: "Liga Profesional", home: "sanlorenzo", away: "velez", offsetMin: 25, seed: 5505 },
  { id: "m_tigres_cruzazul", league: "Liga MX", home: "tigres", away: "cruzazul", offsetMin: 45, seed: 6606 },
  { id: "m_dynamo_sanjose", league: "MLS", home: "dynamo", away: "sanjose", offsetMin: 70, seed: 7707 },
  { id: "m_river_racing", league: "Liga Profesional", home: "river", away: "racing", offsetMin: 120, seed: 8808 },
  { id: "m_indep_boca", league: "Liga Profesional", home: "indep", away: "boca", offsetMin: 180, seed: 9909 },
  { id: "m_chivas_tigres", league: "Liga MX", home: "chivas", away: "tigres", offsetMin: 240, seed: 1010 },
  { id: "m_dallas_dynamo", league: "MLS", home: "dallas", away: "dynamo", offsetMin: 360, seed: 1111 },
  { id: "m_velez_sanlorenzo", league: "Liga Profesional", home: "velez", away: "sanlorenzo", offsetMin: 480, seed: 1212 },
  // Finished and settled
  { id: "m_cruzazul_america", league: "Liga MX", home: "cruzazul", away: "america", offsetMin: -1560, seed: 1313, final: [1, 2] },
  { id: "m_sanjose_austin", league: "MLS", home: "sanjose", away: "austin", offsetMin: -1500, seed: 1414, final: [0, 0] },
  { id: "m_boca_racing", league: "Liga Profesional", home: "boca", away: "racing", offsetMin: -2880, seed: 1515, final: [2, 1] },
  { id: "m_river_indep", league: "Liga Profesional", home: "river", away: "indep", offsetMin: -4320, seed: 1616, final: [3, 0] },
  { id: "m_dynamo_dallas", league: "MLS", home: "dynamo", away: "dallas", offsetMin: -5760, seed: 1717, final: [1, 0] },
  { id: "m_chivas_america", league: "Liga MX", home: "chivas", away: "america", offsetMin: -7200, seed: 1818, final: [0, 2] },
];

// Same rules as pointsFor() in src/lib/predictions/queries.ts: 5 before kickoff, 4 live before 45', 3 later.
const pts = (minute: number) => (minute <= 0 ? 5 : minute < 45 ? 4 : 3);

export function seedPredictions(db: SeedDB) {
  db.insert(schema.matches)
    .values(
      MATCHES.map((m) => {
        const h = TEAMS[m.home];
        const a = TEAMS[m.away];
        const kickoff = new Date(Date.now() + m.offsetMin * MIN);
        return {
          id: m.id,
          league: m.league,
          homeTeam: h.name,
          awayTeam: a.name,
          homeColor: h.c1,
          homeColor2: h.c2,
          awayColor: a.c1,
          awayColor2: a.c2,
          homeCode: h.code,
          awayCode: a.code,
          kickoffAt: kickoff,
          seed: m.seed,
          finalHome: m.final?.[0] ?? null,
          finalAway: m.final?.[1] ?? null,
          settledAt: m.final ? new Date(kickoff.getTime() + 2 * HOUR) : null,
        };
      }),
    )
    .run();

  const rows: (typeof schema.predictions.$inferInsert)[] = [];
  const pickOf = (f: [number, number]) => (f[0] > f[1] ? "home" : f[0] < f[1] ? "away" : "draw");
  const finished = MATCHES.filter((m) => m.final);

  // FulboFan87 wins the 5 most recent settled matches: a 5-win streak. One older loss.
  finished.forEach((m, i) => {
    const right = pickOf(m.final!);
    const wrong = right === "home" ? "away" : "home";
    const win = i < 5;
    const kick = Date.now() + m.offsetMin * MIN;
    rows.push({
      id: `p_fan_${m.id}`,
      userId: uid("fulbofan87"),
      matchId: m.id,
      pick: win ? right : wrong,
      status: win ? "won" : "lost",
      points: win ? pts(0) : 0,
      pickedAtMinute: 0,
      createdAt: new Date(kick - 3 * HOUR),
      settledAt: new Date(kick + 2 * HOUR),
    });
  });
  // Other users: mixed results on settled matches.
  SEED_USERS.slice(1, 9).forEach((u, ui) => {
    finished.forEach((m, mi) => {
      if ((ui + mi) % 3 === 0) return;
      const right = pickOf(m.final!);
      const win = (ui * 7 + mi * 3) % 5 < 3;
      const kick = Date.now() + m.offsetMin * MIN;
      // Most picks come before kickoff; some come live (minute 20 or 60).
      const minute = (ui + mi) % 4 === 1 ? 20 : (ui + mi) % 4 === 2 ? 60 : 0;
      rows.push({
        id: `p_${u.handle}_${m.id}`,
        userId: uid(u.handle),
        matchId: m.id,
        pick: win ? right : right === "home" ? "draw" : "home",
        status: win ? "won" : "lost",
        points: win ? pts(minute) : 0,
        pickedAtMinute: minute,
        createdAt: new Date(minute ? kick + minute * MIN : kick - 2 * HOUR),
        settledAt: new Date(kick + 2 * HOUR),
      });
    });
  });
  // Pending picks on live and upcoming matches.
  const open = MATCHES.filter((m) => !m.final);
  const picks = ["home", "draw", "away"] as const;
  open.slice(0, 8).forEach((m, mi) => {
    SEED_USERS.slice(0, 5).forEach((u, ui) => {
      if ((mi + ui) % 2 === 1) return;
      rows.push({
        id: `p_${u.handle}_${m.id}`,
        userId: uid(u.handle),
        matchId: m.id,
        pick: picks[(mi + ui) % 3],
        status: "pending",
        points: 0,
        pickedAtMinute: 0,
        createdAt: fromNow(Math.min(m.offsetMin, -5) * MIN - 30 * MIN),
      });
    });
  });
  void DAY;
  void ago;
  db.insert(schema.predictions).values(rows).run();
}
