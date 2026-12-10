const TZ = "America/Chicago";

function offsetMs(at: Date): number {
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

/** "2026-12-20" + "19:30" in Texas time to a Date. */
export function texasToDate(date: string, time: string): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !t) return null;
  const guess = new Date(Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]));
  if (Number.isNaN(guess.getTime())) return null;
  // Two passes: the offset at the guess can differ from the offset at the real instant (DST).
  let result = guess.getTime() - offsetMs(guess);
  result = guess.getTime() - offsetMs(new Date(result));
  return new Date(result);
}

/** YYYY-MM-DD in Texas time. */
export function texasDayKey(d: Date | number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
}

/** True when a game's start plus duration is in the past. */
export function gameEnded(g: { startsAt: Date; durationMin: number }): boolean {
  return Date.now() >= g.startsAt.getTime() + g.durationMin * 60_000;
}
