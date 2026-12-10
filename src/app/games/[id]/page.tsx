import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, Clock, MapPin, MessageCircle, Trophy, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { GamesMap } from "@/components/games/map-loader";
import { JoinForm } from "@/components/games/join-form";
import { PitchArt } from "@/components/games/pitch-art";
import { ShareButton } from "@/components/games/share-button";
import { cityName } from "@/lib/cities";
import { dayTime, money } from "@/lib/format";
import { skillLabel } from "@/lib/games/constants";
import { gameEnded } from "@/lib/games/time";
import { getGame } from "@/lib/games/queries";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const g = getGame((await params).id);
  return { title: g ? g.title : "Game not found" };
}

const errors: Record<string, string> = {
  full: "This game is full.",
  ended: "This game has already ended.",
  host: "You host this game, so you can not leave it.",
};

export default async function GamePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; join?: string; joined?: string; left?: string }>;
}) {
  const { id } = await params;
  const { error, join, joined: justJoined, left } = await searchParams;
  const game = getGame(id);
  if (!game) notFound();
  const user = await getCurrentUser();
  const full = game.count >= game.capacity;
  const pct = Math.min(100, Math.round((game.count / game.capacity) * 100));
  const joined = !!user && game.memberIds.includes(user.id);
  const ended = gameEnded(game);
  const confirmJoin = join === "1" && !!user && !joined && !full && !ended;

  return (
    <div className="space-y-5">
      <div className="relative h-40 overflow-hidden rounded-xl border border-gray-200 shadow-card sm:h-52">
        <PitchArt seed={game.id} className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
          <div className="mb-2 flex flex-wrap gap-2">
            {game.highlighted ? <Badge tone="green">Highlighted</Badge> : null}
            <Badge>{game.format}</Badge>
            <Badge tone="blue">{skillLabel(game.skill)}</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{game.title}</h1>
        </div>
      </div>

      {justJoined === "1" && joined ? (
        <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-800">
          You joined {game.title}.
        </p>
      ) : null}
      {left === "1" && !joined ? (
        <p role="status" className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800">
          You left the game.
        </p>
      ) : null}
      {confirmJoin ? (
        <div role="region" aria-label="Confirm join" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3">
          <p className="font-semibold text-green-900">Join this game?</p>
          <JoinForm game={game} userId={user?.id} />
        </div>
      ) : null}
      {error && errors[error] ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {errors[error]}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card>
            <CardBody className="space-y-4 pt-4">
              <dl className="grid gap-4 sm:grid-cols-2">
                <Info icon={<Clock />} label="When">
                  {dayTime(game.startsAt)} ({game.durationMin} min)
                </Info>
                <Info icon={<MapPin />} label="Where">
                  <span className="font-medium">{game.venue}</span>
                  <br />
                  {venueAddress(game.address, cityName(game.city))}
                </Info>
                <Info icon={<Wallet />} label="Price">
                  {money(game.priceCents)}
                </Info>
                <Info icon={<Trophy />} label="Host">
                  {game.host ? (
                    <span className="inline-flex items-center gap-2">
                      <Avatar user={game.host} size="xs" /> {game.host.displayName}
                    </span>
                  ) : (
                    "Unknown"
                  )}
                </Info>
              </dl>
              {game.notes ? <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">{game.notes}</p> : null}

              <div>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 font-medium text-gray-800">
                    <Users className="size-4" aria-hidden="true" /> {game.count}/{game.capacity} spots filled
                  </span>
                  <span className="text-gray-500">{full ? "Full" : `${game.capacity - game.count} left`}</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Spots filled"
                  aria-valuemin={0}
                  aria-valuemax={game.capacity}
                  aria-valuenow={game.count}
                  className="h-2.5 overflow-hidden rounded-full bg-gray-200"
                >
                  <div className={full ? "h-full bg-gold" : "h-full bg-brand"} style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <JoinForm game={game} userId={user?.id} size="lg" ended={ended} />
                <ButtonLink href={`/api/games/${game.id}/ics`} variant="secondary" prefetch={false} download>
                  <CalendarPlus className="size-4" aria-hidden="true" />
                  Add to calendar
                </ButtonLink>
                <ShareButton path={`/games/${game.id}`} />
              </div>
              {!user ? (
                <p className="text-sm text-gray-500">
                  <Link href={`/signin?next=${encodeURIComponent(`/games/${game.id}`)}`} className="font-medium text-brand-dark underline">
                    Sign in
                  </Link>{" "}
                  to join this game.
                </p>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={`Players (${game.count})`} icon={<Users />} />
            <CardBody>
              <ul className="grid gap-2 sm:grid-cols-2">
                {game.people.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-lg border border-gray-100 px-3 py-2">
                    <Avatar user={p} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-800">{p.displayName}</span>
                    {p.id === game.hostId ? <Badge tone="green">Host</Badge> : null}
                  </li>
                ))}
              </ul>
              {game.count < game.capacity ? (
                <p className="mt-3 text-sm text-gray-500">{game.capacity - game.count} spots are open.</p>
              ) : null}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="overflow-hidden">
            <GamesMap
              pins={[{ id: game.id, lat: game.lat, lng: game.lng, title: game.venue, line1: game.address ?? cityName(game.city), href: `https://www.google.com/maps?q=${game.lat},${game.lng}`, linkLabel: "Open in Google Maps" }]}
              center={{ lat: game.lat, lng: game.lng }}
              zoom={14}
              className="h-64"
              label={`Map of ${game.venue}`}
            />
          </Card>
          <Card>
            <CardHeader title="Game chat" icon={<MessageCircle />} />
            <CardBody className="space-y-3">
              <p className="text-sm text-gray-600">
                {joined ? "Talk with the other players." : "Join the game to post. You can read the chat now."}
              </p>
              <ButtonLink href={`/chat?room=game:${game.id}`} variant={joined ? "primary" : "secondary"}>
                Open game chat
              </ButtonLink>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

/** Address text without a duplicated trailing city: "1100 W Illinois Ave, Dallas, TX" stays as is. */
function venueAddress(address: string | null, city: string): string {
  if (!address) return `${city}, TX`;
  return new RegExp(`\\b${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(address) ? address : `${address}, ${city}`;
}

function Info({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 text-brand [&>svg]:size-5" aria-hidden="true">
        {icon}
      </span>
      <div>
        <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">{label}</dt>
        <dd className="text-sm text-gray-800">{children}</dd>
      </div>
    </div>
  );
}
