import Link from "next/link";
import clsx from "clsx";
import { Flame, Trophy } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import type { LeaderRow, UserStats } from "@/lib/predictions/queries";

function PointsRules() {
  return (
    <div className="mt-4 border-t border-gray-100 pt-3">
      <h3 className="text-sm font-semibold text-gray-900">How points work</h3>
      <ul className="mt-1.5 space-y-0.5 text-sm text-gray-600">
        <li>Right pick: 3 points.</li>
        <li>Pick before kickoff: +2.</li>
        <li>Pick live before minute 45: +1.</li>
        <li>Picks lock at minute 75.</li>
      </ul>
    </div>
  );
}

export function MyStatsCard({
  stats,
  weekRank,
  signedIn,
  next,
  openPicks,
}: {
  stats: UserStats | null;
  weekRank: number | null;
  signedIn: boolean;
  next: string;
  /** Picks waiting for a result. */
  openPicks?: number;
}) {
  if (!signedIn || !stats) {
    return (
      <Card>
        <CardHeader icon={<Flame />} title="My stats" />
        <CardBody>
          <p className="mb-3 text-sm text-gray-600">Sign in to pick winners, build a streak and join the leaderboard.</p>
          <ButtonLink href={`/signin?next=${encodeURIComponent(next)}`} size="sm">
            Sign in to play
          </ButtonLink>
          <PointsRules />
        </CardBody>
      </Card>
    );
  }
  const items = [
    { label: "Points", value: stats.points },
    { label: "Accuracy", value: `${stats.accuracy}%` },
    { label: "Current streak", value: stats.currentStreak },
    { label: "Best streak", value: stats.bestStreak },
    ...(openPicks === undefined ? [] : [{ label: "Open picks", value: openPicks }]),
  ];
  return (
    <Card>
      <CardHeader icon={<Flame />} title="My stats" />
      <CardBody>
        <dl className="grid grid-cols-2 gap-2">
          {items.map((i) => (
            <div key={i.label} className="rounded-lg bg-gray-50 px-3 py-2">
              <dt className="text-xs text-gray-500">{i.label}</dt>
              <dd className="text-xl font-bold text-gray-900 tabular-nums">{i.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-gray-600">
          {stats.settled
            ? `${stats.won} won, ${stats.lost} lost.`
            : "No finished picks yet. Pick a match to start."}{" "}
          {weekRank ? `You are #${weekRank} this week.` : null}
        </p>
        <PointsRules />
      </CardBody>
    </Card>
  );
}

export function LeaderboardCard({
  rows,
  range,
  meId,
  hrefFor,
}: {
  rows: LeaderRow[];
  range: "week" | "all";
  meId?: string;
  hrefFor: (range: "week" | "all") => string;
}) {
  return (
    <Card>
      <CardHeader icon={<Trophy />} title="Leaderboard" />
      <CardBody>
        <div className="mb-3 flex gap-1 rounded-lg bg-gray-100 p-1 text-sm" role="tablist" aria-label="Leaderboard range">
          {(["week", "all"] as const).map((r) => (
            <Link
              key={r}
              href={hrefFor(r)}
              role="tab"
              aria-selected={range === r}
              scroll={false}
              className={clsx(
                "flex h-10 flex-1 items-center justify-center rounded-md px-3 text-center font-medium focus-visible:outline-2 focus-visible:outline-brand",
                range === r ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900",
              )}
            >
              {r === "week" ? "This week" : "All time"}
            </Link>
          ))}
        </div>
        {rows.length === 0 ? (
          <p className="text-sm text-gray-500">No points yet. Be the first.</p>
        ) : (
          <ol className="space-y-1">
            {rows.map((r) => (
              <li
                key={r.user.id}
                className={clsx(
                  "flex items-center gap-2 rounded-lg px-2 py-1.5",
                  r.user.id === meId && "bg-green-50",
                )}
              >
                <span className="w-5 text-sm font-semibold text-gray-500 tabular-nums">{r.rank}</span>
                <Avatar user={r.user} size="xs" />
                <span className="flex min-w-0 flex-1 items-center gap-1.5 text-sm font-medium text-gray-900">
                  <span className="truncate">{r.user.displayName}</span>
                  {r.rank === 1 && range === "week" ? (
                    <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                      Top Predictor
                    </span>
                  ) : null}
                </span>
                {r.currentStreak >= 2 ? (
                  <span className="flex items-center gap-0.5 text-xs text-orange-600" title="Current win streak">
                    <Flame className="size-3.5" aria-hidden />
                    {r.currentStreak}
                  </span>
                ) : null}
                <span className="w-12 text-right text-sm font-semibold text-gray-900 tabular-nums">{r.points} pts</span>
              </li>
            ))}
          </ol>
        )}
      </CardBody>
    </Card>
  );
}
