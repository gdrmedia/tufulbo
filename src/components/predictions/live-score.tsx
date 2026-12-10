"use client";

import clsx from "clsx";
import { LiveBadge } from "@/components/ui/badge";
import type { LiveState } from "@/lib/predictions/live-state";
import { useLive } from "./use-live";

/** Score box in the middle of a match row. Updates by itself while the match is on. */
export function LiveScore({
  initial,
  kickoffText,
  size = "md",
}: {
  initial: LiveState;
  kickoffText: string;
  size?: "md" | "lg";
}) {
  const s = useLive(initial);
  const big = size === "lg";
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div
        aria-live="polite"
        className={clsx(
          "min-w-16 rounded-lg border border-gray-200 bg-white px-3 text-center font-bold text-gray-900 tabular-nums",
          big ? "py-2 text-4xl" : "py-0 text-xl leading-8",
        )}
      >
        {s.status === "scheduled" ? (
          <span className={clsx("font-semibold text-gray-500", big ? "text-2xl" : "text-base")}>vs</span>
        ) : (
          <>
            <span className="sr-only">Score: </span>
            {s.homeScore} - {s.awayScore}
          </>
        )}
      </div>
      {s.status === "live" ? (
        <span className="flex items-center gap-1.5">
          <LiveBadge />
          <span className="text-xs font-semibold text-brand-dark tabular-nums">{s.label}</span>
        </span>
      ) : s.status === "halftime" ? (
        <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold tracking-wide text-amber-800">
          HALFTIME
        </span>
      ) : s.status === "finished" ? (
        <span className="rounded bg-gray-100 px-2 py-0.5 text-[11px] font-bold tracking-wide text-gray-600">
          FULL TIME
        </span>
      ) : (
        <span className="text-xs text-gray-500">{kickoffText}</span>
      )}
    </div>
  );
}
