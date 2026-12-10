import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { TeamBadge } from "@/components/ui/team-badge";
import { LiveScore } from "@/components/predictions/live-score";
import { PickControl } from "@/components/predictions/pick-control";
import { MatchTimeline } from "@/components/predictions/timeline";
import { dayTime } from "@/lib/format";
import { wallClock } from "@/lib/predictions/clock";
import { getCurrentUser } from "@/lib/session";
import { getMatchView, getPickSplit, getUserPicks } from "@/lib/predictions/queries";

export const metadata: Metadata = { title: "Match" };

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const now = wallClock();
  const view = getMatchView(id, now);
  if (!view) notFound();
  const { match: m, state } = view;
  const user = await getCurrentUser();
  const mine = user ? getUserPicks(user.id, [m.id]).get(m.id) : undefined;
  const split = getPickSplit(m.id);
  const rows = [
    { key: "home", label: m.homeTeam, pct: split.pct.home, n: split.count.home, bar: m.homeColor },
    { key: "draw", label: "Draw", pct: split.pct.draw, n: split.count.draw, bar: "#9ca3af" },
    { key: "away", label: m.awayTeam, pct: split.pct.away, n: split.count.away, bar: m.awayColor },
  ];

  return (
    <>
      <Link
        href="/predictions"
        className="mb-4 inline-flex items-center gap-1 rounded text-sm text-gray-600 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-brand"
      >
        <ChevronLeft className="size-4" aria-hidden /> All matches
      </Link>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          <Card className="p-5">
            <p className="mb-4 text-center text-xs font-semibold tracking-wide text-gray-500 uppercase">
              {m.league} · {dayTime(m.kickoffAt, now)}
            </p>
            <h1 className="sr-only">
              {m.homeTeam} against {m.awayTeam}
            </h1>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div className="flex flex-col items-center gap-2 text-center">
                <TeamBadge code={m.homeCode} color={m.homeColor} color2={m.homeColor2} size="lg" />
                <span className="font-semibold text-gray-900">{m.homeTeam}</span>
              </div>
              <LiveScore initial={state} kickoffText={dayTime(m.kickoffAt, now)} size="lg" />
              <div className="flex flex-col items-center gap-2 text-center">
                <TeamBadge code={m.awayCode} color={m.awayColor} color2={m.awayColor2} size="lg" />
                <span className="font-semibold text-gray-900">{m.awayTeam}</span>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Goals" />
            <CardBody>
              <MatchTimeline initial={state} homeName={m.homeTeam} awayName={m.awayTeam} />
            </CardBody>
          </Card>
        </div>

        <aside className="flex flex-col gap-4">
          <Card>
            <CardHeader title="Your pick" />
            <CardBody>
              <PickControl
                initial={state}
                homeName={m.homeTeam}
                awayName={m.awayTeam}
                myPick={(mine?.pick as "home" | "draw" | "away" | undefined) ?? null}
                result={mine ? { status: mine.status as "pending" | "won" | "lost", points: mine.points } : null}
                signedIn={!!user}
                next={`/predictions/${m.id}`}
                expanded
              />
              <p className="mt-3 text-center text-xs text-gray-500">
                Change your pick until minute 75. Picks before kickoff earn the most points.
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="What fans picked" />
            <CardBody>
              {split.total === 0 ? (
                <p className="text-sm text-gray-500">No picks yet. Be the first.</p>
              ) : (
                <ul className="space-y-3">
                  {rows.map((r) => (
                    <li key={r.key}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="font-medium text-gray-900">{r.label}</span>
                        <span className="text-gray-600 tabular-nums">
                          {r.pct}% ({r.n})
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-gray-100" role="presentation">
                        <div className="h-full rounded-full" style={{ width: `${r.pct}%`, backgroundColor: r.bar }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-gray-500">{split.total} picks in total.</p>
            </CardBody>
          </Card>
        </aside>
      </div>
    </>
  );
}
