import Link from "next/link";
import clsx from "clsx";
import { TeamBadge } from "@/components/ui/team-badge";
import { dayTime } from "@/lib/format";
import type { MatchView } from "@/lib/predictions/queries";
import type { Prediction } from "@/db/schema/predictions";
import { LiveScore } from "./live-score";
import { PickControl } from "./pick-control";

/** One match: badges, names, score, LIVE pill and a Pick Winner button. */
export function MatchRow({
  view,
  myPick,
  signedIn,
  next,
  now,
  showLeague = true,
  className,
}: {
  view: MatchView;
  myPick?: Prediction;
  signedIn: boolean;
  next: string;
  now: number;
  showLeague?: boolean;
  className?: string;
}) {
  const { match: m, state } = view;
  const href = `/predictions/${m.id}`;
  return (
    <li className={clsx("@container rounded-lg border border-gray-200 bg-white p-2", className)}>
      {showLeague ? (
        <p className="mb-2 text-center text-[11px] font-semibold tracking-wide text-gray-500 uppercase">{m.league}</p>
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5">
        <Link href={href} className="flex min-w-0 flex-col items-center gap-1 rounded text-center focus-visible:outline-2 focus-visible:outline-brand @[20rem]:flex-row @[20rem]:gap-2 @[20rem]:text-left">
          <TeamBadge code={m.homeCode} color={m.homeColor} color2={m.homeColor2} size="sm" className="@md:size-10" />
          <span className="min-w-0 text-sm leading-tight font-medium text-gray-900">{m.homeTeam}</span>
        </Link>
        <Link href={href} aria-label={`${m.homeTeam} against ${m.awayTeam}, match page`} className="rounded focus-visible:outline-2 focus-visible:outline-brand">
          <LiveScore initial={state} kickoffText={dayTime(m.kickoffAt, now)} />
        </Link>
        <Link href={href} className="flex min-w-0 flex-col items-center gap-1 rounded text-center focus-visible:outline-2 focus-visible:outline-brand @[20rem]:flex-row-reverse @[20rem]:gap-2 @[20rem]:text-right">
          <TeamBadge code={m.awayCode} color={m.awayColor} color2={m.awayColor2} size="sm" className="@md:size-10" />
          <span className="min-w-0 text-sm leading-tight font-medium text-gray-900">{m.awayTeam}</span>
        </Link>
      </div>
      <div className="mt-1.5">
        <PickControl
          initial={state}
          homeName={m.homeTeam}
          awayName={m.awayTeam}
          myPick={(myPick?.pick as "home" | "draw" | "away" | undefined) ?? null}
          result={myPick ? { status: myPick.status as "pending" | "won" | "lost", points: myPick.points } : null}
          signedIn={signedIn}
          next={next}
        />
      </div>
    </li>
  );
}
