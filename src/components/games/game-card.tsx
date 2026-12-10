import Link from "next/link";
import { MapPin, Users } from "lucide-react";
import { Badge, HighlightedBadge } from "@/components/ui/badge";
import { AvatarStack } from "@/components/ui/avatar";
import { cityName } from "@/lib/cities";
import { dayTime, money } from "@/lib/format";
import { skillLabel } from "@/lib/games/constants";
import type { GameSummary } from "@/lib/games/queries";
import { PitchArt } from "./pitch-art";
import { JoinForm } from "./join-form";

export function GameCard({ game, userId }: { game: GameSummary; userId?: string | null }) {
  const left = game.capacity - game.count;
  return (
    <article
      className={`flex overflow-hidden rounded-xl border bg-white shadow-card ${
        game.highlighted ? "border-brand/60 ring-1 ring-brand/30" : "border-gray-200"
      }`}
    >
      <Link
        href={`/games/${game.id}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative hidden w-44 shrink-0 sm:block md:w-56"
      >
        <PitchArt seed={game.id} className="absolute inset-0 size-full" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          {game.highlighted ? <HighlightedBadge /> : null}
          <Badge tone="neutral">{game.format}</Badge>
          <Badge tone="blue">{skillLabel(game.skill)}</Badge>
          <Badge tone={game.priceCents === 0 ? "green" : "gold"}>{money(game.priceCents)}</Badge>
        </div>
        <h3 className="text-base font-semibold text-gray-900">
          <Link href={`/games/${game.id}`} className="hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-brand">
            {game.title}
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
          {dayTime(game.startsAt)}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-gray-500">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {game.venue}, {cityName(game.city)}
          </span>
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-sm text-gray-600">
              <Users className="size-3.5" aria-hidden="true" />
              {game.count}/{game.capacity} spots{left > 0 && left <= 3 ? ` (${left} left)` : ""}
            </p>
            <AvatarStack users={game.people} total={game.count} />
          </div>
          <JoinForm game={game} userId={userId} />
        </div>
      </div>
    </article>
  );
}
