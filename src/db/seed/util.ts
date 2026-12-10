import type { DB } from "../index";

export type SeedDB = DB;

const TZ = "America/Chicago";
export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

/** Offset (ms) of Texas time from UTC at the given instant. */
function tzOffsetMs(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** A Date for `hour:minute` Texas time, `dayOffset` days from today. */
export function at(dayOffset: number, hour: number, minute = 0): Date {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now).split("-").map(Number);
  const guess = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + dayOffset, hour, minute));
  return new Date(guess.getTime() - tzOffsetMs(guess));
}

export const ago = (ms: number) => new Date(Date.now() - ms);
export const fromNow = (ms: number) => new Date(Date.now() + ms);

/** Stable ids so seeds can reference each other. */
export const uid = (handle: string) => `u_${handle}`;
export const gid = (slug: string) => `g_${slug}`;
