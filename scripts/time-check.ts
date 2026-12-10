import assert from "node:assert/strict";
import { texasToDate } from "../src/lib/games/time";

// 2027-03-14: DST starts at 02:00 CST. 05:00 local is CDT (UTC-5) -> 10:00Z.
assert.equal(texasToDate("2027-03-14", "05:00")?.toISOString(), "2027-03-14T10:00:00.000Z");
// Ordinary winter / summer times.
assert.equal(texasToDate("2027-01-10", "19:30")?.toISOString(), "2027-01-11T01:30:00.000Z");
assert.equal(texasToDate("2027-07-10", "19:30")?.toISOString(), "2027-07-11T00:30:00.000Z");
// 2027-11-07: DST ends at 02:00 CDT; 01:30 happens twice. Either instant is acceptable, and it must be that day.
const fall = texasToDate("2027-11-07", "01:30")!;
assert.ok(["2027-11-07T06:30:00.000Z", "2027-11-07T07:30:00.000Z"].includes(fall.toISOString()), fall.toISOString());
assert.equal(texasToDate("2027-02-30x", "10:00"), null);
console.log("time-check ok");
