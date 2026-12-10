// Run: npx tsx src/lib/predictions/sim.check.ts
import assert from "node:assert/strict";
import { isLocked, matchLength, simulate, type SimMatch } from "./sim";

const KICK = 1_800_000_000_000;
let totalGoals = 0;
let homeGoals = 0;
const N = 3000;

for (let seed = 1; seed <= N; seed++) {
  const m: SimMatch = { seed: seed * 7919, kickoffAt: KICK };
  const len = matchLength(m);
  assert.ok(len >= 105 + 3 && len <= 105 + 10, `length ${len}`);
  let prevH = 0;
  let prevA = 0;
  let prevMinute = 0;
  const seen = new Set<string>();
  for (let t = -5; t <= len + 5; t += 0.5) {
    const s = simulate(m, KICK + t * 60_000);
    const again = simulate(m, KICK + t * 60_000);
    assert.deepEqual(s, again, "deterministic");
    assert.ok(s.homeScore >= prevH && s.awayScore >= prevA, "scores never drop");
    assert.ok(s.minute >= prevMinute, "minute never drops");
    prevH = s.homeScore;
    prevA = s.awayScore;
    prevMinute = s.minute;
    seen.add(s.status);
    if (s.status === "halftime") assert.equal(s.label, "HT");
    if (t < 0) assert.equal(s.status, "scheduled");
    if (t > len) assert.equal(s.status, "finished");
    if (seed === 1 && s.status === "live" && s.clock >= 75) assert.ok(isLocked(s));
  }
  assert.deepEqual([...seen].sort(), ["finished", "halftime", "live", "scheduled"]);
  const fin = simulate(m, KICK + (len + 1) * 60_000);
  assert.equal(fin.events.length, fin.homeScore + fin.awayScore);
  totalGoals += fin.events.length;
  homeGoals += fin.homeScore;
}
const avg = totalGoals / N;
console.log(`avg goals per match: ${avg.toFixed(2)}, home share: ${(homeGoals / totalGoals).toFixed(2)}`);
assert.ok(avg > 2.4 && avg < 3.0, "realistic goal rate");
assert.ok(homeGoals / totalGoals > 0.5, "home edge");

// Forced final scores are respected.
const forced = simulate({ seed: 42, kickoffAt: KICK, finalHome: 3, finalAway: 1 }, KICK + 200 * 60_000);
assert.equal(forced.homeScore, 3);
assert.equal(forced.awayScore, 1);

// Stronger home side scores more on average.
let strong = 0;
let weak = 0;
for (let seed = 1; seed <= 1000; seed++) {
  const f = simulate({ seed, kickoffAt: KICK, homeStrength: 130, awayStrength: 80 }, KICK + 200 * 60_000);
  strong += f.homeScore;
  weak += f.awayScore;
}
assert.ok(strong > weak * 1.5, "strength tilts goals");
console.log("sim.check: all assertions passed");
