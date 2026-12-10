"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
}

/** Counts down to `endsAt` (ms since epoch). Renders nothing until mounted to avoid hydration drift. */
export function Countdown({ endsAt, className }: { endsAt: number; className?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return <span className={className}>&nbsp;</span>;
  const left = endsAt - now;
  if (left <= 0) return <span className={className}>Ended</span>;
  const { d, h, m, s } = parts(left);
  return (
    <span className={className} suppressHydrationWarning>
      {d}d {String(h).padStart(2, "0")}h {String(m).padStart(2, "0")}m {String(s).padStart(2, "0")}s
    </span>
  );
}
