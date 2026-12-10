"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Check, Lock } from "lucide-react";
import type { LiveState } from "@/lib/predictions/live-state";
import { buttonClasses } from "@/components/ui/button";
import { pickWinner } from "@/app/predictions/actions";
import { useLive } from "./use-live";

type Pick = "home" | "draw" | "away";

export type PickResult = { status: "pending" | "won" | "lost"; points: number };

/** "Pick Winner" button. Opens home / draw / away choices. Locks at minute 75. */
export function PickControl({
  initial,
  homeName,
  awayName,
  myPick,
  result,
  signedIn,
  next,
  expanded = false,
}: {
  initial: LiveState;
  homeName: string;
  awayName: string;
  myPick: Pick | null;
  result?: PickResult | null;
  signedIn: boolean;
  next: string;
  /** Show the choices without a toggle button (match page). */
  expanded?: boolean;
}) {
  const live = useLive(initial);
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const label = (p: Pick) => (p === "home" ? homeName : p === "away" ? awayName : "Draw");

  if (result && result.status !== "pending" && myPick) {
    return (
      <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm">
        <span className="text-gray-600">Your pick: {label(myPick)}</span>
        <span
          className={clsx(
            "rounded-full px-2 py-0.5 text-xs font-semibold",
            result.status === "won" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700",
          )}
        >
          {result.status === "won" ? `Won +${result.points}` : "Lost"}
        </span>
      </p>
    );
  }

  if (live.locked) {
    return (
      <p className="flex items-center justify-center gap-1.5 text-sm text-gray-500">
        <Lock className="size-3.5" aria-hidden />
        {myPick ? `Your pick: ${label(myPick)}. Locked.` : live.status === "finished" ? "Picks closed." : "Picks closed (after minute 75)."}
      </p>
    );
  }

  const worth = live.status === "scheduled" ? 5 : live.minute < 45 ? 4 : 3;
  const worthText = `Right pick: +${worth}`;

  if (!signedIn) {
    return (
      <div className="flex min-h-8 flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <Link href={`/signin?next=${encodeURIComponent(next)}`} className={buttonClasses("outline")}>
          Pick Winner
        </Link>
        <p className="text-sm text-gray-600">{worthText}</p>
      </div>
    );
  }

  const showChoices = expanded || open;

  return (
    <div className="flex flex-col items-center gap-2">
      {showChoices ? <p className="text-sm text-gray-600">{myPick ? `Your pick: ${label(myPick)}. ${worthText}` : worthText}</p> : null}
      {!showChoices ? (
        <div className="flex min-h-8 flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <button type="button" onClick={() => setOpen(true)} className={buttonClasses("outline")}>
            {myPick ? "Change pick" : "Pick Winner"}
          </button>
          <p className="flex min-w-0 max-w-full items-center gap-1 text-sm text-gray-600">
            {myPick ? <Check className="size-4 shrink-0 text-brand" aria-hidden /> : null}
            <span className="truncate" title={myPick ? `Your pick: ${label(myPick)}` : undefined}>
              {myPick ? `${label(myPick)}, +${worth}` : worthText}
            </span>
          </p>
        </div>
      ) : (
        <form
          action={(fd) => {
            start(async () => {
              await pickWinner(fd);
              setOpen(false);
            });
          }}
          className="flex w-full flex-wrap justify-center gap-2"
        >
          <input type="hidden" name="matchId" value={initial.id} />
          <input type="hidden" name="next" value={next} />
          {(["home", "draw", "away"] as const).map((p) => (
            <button
              key={p}
              type="submit"
              name="pick"
              value={p}
              disabled={pending}
              aria-pressed={myPick === p}
              className={buttonClasses(
                myPick === p ? "primary" : "outline",
                "sm",
                "max-w-40 min-w-0 truncate",
              )}
            >
              {p === "draw" ? "Draw" : `${label(p)} wins`}
            </button>
          ))}
          {!expanded ? (
            <button type="button" onClick={() => setOpen(false)} className={buttonClasses("ghost", "sm")}>
              Cancel
            </button>
          ) : null}
        </form>
      )}
    </div>
  );
}
