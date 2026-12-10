"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { LiveState } from "@/lib/predictions/live-state";

// One shared poller for every score on the page. It asks /api/matches/live
// every 10 seconds for the ids that are on screen, and stops when none are.
const POLL_MS = 10_000;
const states = new Map<string, LiveState>();
const subs = new Map<() => void, string>();
let timer: ReturnType<typeof setInterval> | null = null;

async function poll() {
  const ids = [...new Set(subs.values())];
  if (!ids.length || document.visibilityState === "hidden") return;
  try {
    const res = await fetch(`/api/matches/live?ids=${encodeURIComponent(ids.join(","))}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as { matches: LiveState[] };
    for (const s of data.matches) states.set(s.id, s);
    for (const cb of [...subs.keys()]) cb();
  } catch {
    // Offline or server restarting. Try again next tick.
  }
}

function subscribe(id: string, cb: () => void) {
  subs.set(cb, id);
  if (!timer) timer = setInterval(poll, POLL_MS);
  return () => {
    subs.delete(cb);
    if (!subs.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/** Live state for a match. Starts from the server-rendered state, then follows the poller. */
export function useLive(initial: LiveState): LiveState {
  const id = initial.id;
  const sub = useCallback((cb: () => void) => subscribe(id, cb), [id]);
  const polled = useSyncExternalStore(
    sub,
    () => states.get(id),
    () => undefined,
  );
  return polled && polled.asOf > initial.asOf ? polled : initial;
}
