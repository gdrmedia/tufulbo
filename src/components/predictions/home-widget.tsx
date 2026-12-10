import { Activity, Star, Trophy } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { wallClock } from "@/lib/predictions/clock";
import { getCurrentUser } from "@/lib/session";
import { getMatchViews, getTopStreak, getUserPicks } from "@/lib/predictions/queries";
import { MatchRow } from "./match-row";

/** Home dashboard card: two live matches, Pick Winner, and the current top streak. */
export async function PredictionsHomeWidget() {
  const now = wallClock();
  const user = await getCurrentUser();
  const { live, upcoming } = getMatchViews(now);
  // Prefer live matches that can still take picks, then fill with the next kickoffs.
  const open = [...live].sort((a, b) => Number(a.state.locked) - Number(b.state.locked) || a.state.minute - b.state.minute);
  const shown = [...open, ...upcoming].slice(0, 2);
  const picks = user ? getUserPicks(user.id, shown.map((v) => v.match.id)) : new Map();
  const top = getTopStreak(now);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader icon={<Activity />} title="Live Predictions 24/7" href="/predictions" className="pt-3 pb-1.5" />
      <div className="flex flex-1 flex-col gap-2 px-4 pb-3">
        <ul className="flex flex-col gap-2">
          {shown.map((v) => (
            <MatchRow
              key={v.match.id}
              view={v}
              myPick={picks.get(v.match.id)}
              signedIn={!!user}
              next="/"
              now={now}
              showLeague={false}
            />
          ))}
        </ul>
        {top ? (
          <div className="mt-auto flex items-center gap-3 rounded-lg border border-gold/25 bg-cream px-3 py-1.5">
            <Trophy className="size-7 shrink-0 text-gold" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900">{top.streak}-Win Streak</p>
              <p className="truncate text-xs text-gray-600">by {top.user.displayName}</p>
            </div>
            {top.isTopPredictor ? (
              <span className="flex shrink-0 items-center gap-1.5 text-sm text-gray-700">
                <Star className="size-5 fill-gold text-gold" aria-hidden />
                Top Predictor
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
