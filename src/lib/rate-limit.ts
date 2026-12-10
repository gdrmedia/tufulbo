/** Small in-memory sliding-window limiter. Per process; resets on restart. */
type Bucket = { windowMs: number; hits: Map<string, number[]>; lastPrune: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(name: string, key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  let b = buckets.get(name);
  if (!b) {
    b = { windowMs, hits: new Map(), lastPrune: now };
    buckets.set(name, b);
  }
  if (now - b.lastPrune > 60_000) {
    b.lastPrune = now;
    for (const [k, list] of b.hits) {
      if (!list.some((t) => now - t < windowMs)) b.hits.delete(k);
    }
  }
  const list = (b.hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) {
    b.hits.set(key, list);
    return false;
  }
  list.push(now);
  b.hits.set(key, list);
  return true;
}

/**
 * Client IP key. Proxy headers are read only when TRUST_PROXY=1 (one trusted proxy that appends to
 * X-Forwarded-For). Otherwise every client shares the key "direct", so callers use a higher global limit.
 */
export function clientIp(h: Headers): string {
  if (process.env.TRUST_PROXY !== "1") return "direct";
  const parts = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  const fwd = parts && parts.length ? parts[parts.length - 1] : undefined;
  return fwd || h.get("x-real-ip")?.trim() || "direct";
}
