// All dates show in Texas time (Central) so server and browser agree.
const TZ = "America/Chicago";

export function money(cents: number): string {
  if (cents === 0) return "Free";
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

function dayKey(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d); // YYYY-MM-DD
}

export function timeOfDay(date: Date | number): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/** "Today 7:00 PM", "Tomorrow 8:00 PM", "Sat 7:00 PM", "Dec 20 7:00 PM" */
export function dayTime(date: Date | number, now: Date | number = Date.now()): string {
  const d = new Date(date);
  const n = new Date(now);
  const t = timeOfDay(d);
  const key = dayKey(d);
  if (key === dayKey(n)) return `Today ${t}`;
  if (key === dayKey(new Date(n.getTime() + 86_400_000))) return `Tomorrow ${t}`;
  if (key === dayKey(new Date(n.getTime() - 86_400_000))) return `Yesterday ${t}`;
  const diffDays = (d.getTime() - n.getTime()) / 86_400_000;
  if (diffDays > 0 && diffDays < 6) {
    const wd = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" }).format(d);
    return `${wd} ${t}`;
  }
  const md = new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short", day: "numeric" }).format(d);
  return `${md} ${t}`;
}

/** "just now", "5m ago", "3h ago", "2d ago", "Dec 3" */
export function relativeTime(date: Date | number, now: Date | number = Date.now()): string {
  const diff = new Date(now).getTime() - new Date(date).getTime();
  const s = Math.round(diff / 1000);
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short", day: "numeric" }).format(date);
}

/** "0:42", "1:03", "12:05" */
export function duration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 20);
}
