"use client";

import { Goal } from "lucide-react";
import type { LiveState } from "@/lib/predictions/live-state";
import { useLive } from "./use-live";

export function MatchTimeline({ initial, homeName, awayName }: { initial: LiveState; homeName: string; awayName: string }) {
  const s = useLive(initial);
  if (s.status === "scheduled") return <p className="text-sm text-gray-500">The match has not started.</p>;
  if (!s.events.length) return <p className="text-sm text-gray-500">No goals yet.</p>;
  return (
    <ol aria-live="polite" className="space-y-2">
      {s.events.map((g, i) => (
        <li
          key={`${g.label}-${i}`}
          className="flex items-center gap-3 text-sm"
        >
          <span className="w-14 font-semibold text-gray-500 tabular-nums">{g.label}</span>
          <Goal className="size-4 text-brand" aria-hidden />
          <span className="font-medium text-gray-900">Goal: {g.side === "home" ? homeName : awayName}</span>
        </li>
      ))}
    </ol>
  );
}
