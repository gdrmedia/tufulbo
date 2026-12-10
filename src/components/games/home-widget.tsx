import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { AvatarStack } from "@/components/ui/avatar";
import { HighlightedBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CITIES } from "@/lib/cities";
import { dayTime } from "@/lib/format";
import { listUpcomingGames } from "@/lib/games/queries";
import { getCurrentUser } from "@/lib/session";
import { TexasMap, type TexasPin } from "./texas-map";
import { PitchArt } from "./pitch-art";
import { JoinForm } from "./join-form";

const LABEL_SIDE: Partial<Record<string, TexasPin["labelSide"]>> = { austin: "left" };

/** Map card: a static Texas map with one pin per city that has upcoming games. */
export async function GamesHomeMap() {
  const games = listUpcomingGames();
  const pins: TexasPin[] = [];
  for (const c of CITIES) {
    const n = games.filter((g) => g.city === c.slug).length;
    if (n === 0) continue;
    pins.push({ slug: c.slug, name: c.name, lat: c.lat, lng: c.lng, games: n, labelSide: LABEL_SIDE[c.slug] });
  }
  return (
    <Card className="h-full overflow-hidden">
      <TexasMap pins={pins} label="Map of upcoming pickup games in Texas" />
    </Card>
  );
}

/** "Upcoming Pickup Games" card with two rows. */
export async function GamesHomeWidget() {
  const user = await getCurrentUser();
  const games = listUpcomingGames().slice(0, 2);
  return (
    <Card className="relative">
      <CardHeader icon={<MapPin />} title="Upcoming Pickup Games" />
      <div className="space-y-3 pr-4 pb-4 pl-4 lg:pr-14">
        {games.length === 0 ? (
          <EmptyState title="No games yet" text="Be the first. Armar un Fulbo." />
        ) : (
          games.map((g) => (
            <article
              key={g.id}
              className={`relative flex gap-3 rounded-xl border p-2 ${g.highlighted ? "border-brand/60 bg-green-50/40" : "border-gray-200 hover:border-gray-300"}`}
            >
              <div className="relative w-24 shrink-0 self-stretch overflow-hidden rounded-lg sm:w-36 md:w-24 lg:w-40">
                <PitchArt seed={g.id} className="absolute inset-0 size-full" />
                {g.highlighted ? <HighlightedBadge className="absolute top-2 left-2" /> : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 py-1">
                <h3 className="text-base leading-snug font-semibold text-gray-900">
                  <Link href={`/games/${g.id}`} className="rounded after:absolute after:inset-0 after:content-[''] hover:text-brand-dark">
                    {g.title}
                  </Link>
                </h3>
                <p className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
                  {dayTime(g.startsAt)}
                </p>
                <p className="text-sm text-gray-500">
                  {g.count}/{g.capacity} spots
                </p>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-2">
                  <AvatarStack users={g.people} total={g.count} />
                  {g.highlighted ? (
                    <div className="relative z-10">
                      <JoinForm game={g} userId={user?.id} />
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          ))
        )}
      </div>
      <Link
        href="/games"
        aria-label="See all games"
        className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50 lg:top-1/2 lg:-translate-y-1/2"
      >
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </Card>
  );
}
