import Link from "next/link";
import clsx from "clsx";
import { Plus, CalendarX } from "lucide-react";
import { PageHeader } from "@/components/ui/page";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { GameCard } from "@/components/games/game-card";
import { GamesMap } from "@/components/games/map-loader";
import type { MapPin } from "@/components/games/games-map";
import { CITIES, TEXAS_CENTER, getCity, isCitySlug, cityName } from "@/lib/cities";
import { dayTime } from "@/lib/format";
import { FORMATS, WHEN_FILTERS, type WhenFilter } from "@/lib/games/constants";
import { listUpcomingGames } from "@/lib/games/queries";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Pickup Games" };
export const dynamic = "force-dynamic";

type SP = { city?: string; when?: string; format?: string };

function href(sp: SP, patch: Partial<SP>) {
  const m = { ...sp, ...patch };
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(m)) if (v && v !== "all") q.set(k, v);
  const s = q.toString();
  return s ? `/games?${s}` : "/games";
}

function Chip({ to, active, children }: { to: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={to}
      aria-current={active ? "true" : undefined}
      className={clsx(
        "inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        active ? "border-brand-dark bg-brand-dark text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
      )}
    >
      {children}
    </Link>
  );
}

export default async function GamesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const city = sp.city && isCitySlug(sp.city) ? sp.city : undefined;
  const when = (WHEN_FILTERS.some((w) => w.value === sp.when) ? sp.when : "all") as WhenFilter;
  const format = FORMATS.find((f) => f === sp.format);
  const cur: SP = { city, when, format };

  const [user, games] = [await getCurrentUser(), null as null];
  void games;
  const list = listUpcomingGames({ city, when, format });

  const pins: MapPin[] = list.map((g) => ({
    id: g.id,
    lat: g.lat,
    lng: g.lng,
    title: g.title,
    line1: dayTime(g.startsAt),
    line2: `${g.count}/${g.capacity} spots`,
    href: `/games/${g.id}`,
  }));
  const c = city ? getCity(city) : undefined;
  const center = c ? { lat: c.lat, lng: c.lng } : TEXAS_CENTER;
  const zoom = c ? 11 : TEXAS_CENTER.zoom;

  return (
    <>
      <PageHeader
        title="Pickup Games"
        text="Find a game near you and join in."
        action={
          <ButtonLink href="/games/new">
            <Plus className="size-4" aria-hidden="true" />
            Armar un Fulbo
          </ButtonLink>
        }
      />

      <div className="mb-5 space-y-3">
        <nav aria-label="City" className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 -my-1 py-1.5">
          <Chip to={href(cur, { city: undefined })} active={!city}>
            All cities
          </Chip>
          {CITIES.map((x) => (
            <Chip key={x.slug} to={href(cur, { city: x.slug })} active={city === x.slug}>
              {x.name}
            </Chip>
          ))}
        </nav>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
          <nav aria-label="Date" className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 -my-1 py-1.5">
            {WHEN_FILTERS.map((w) => (
              <Chip key={w.value} to={href(cur, { when: w.value })} active={when === w.value}>
                {w.label}
              </Chip>
            ))}
          </nav>
          <nav aria-label="Format" className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 -my-1 py-1.5">
            <Chip to={href(cur, { format: undefined })} active={!format}>
              Any format
            </Chip>
            {FORMATS.map((f) => (
              <Chip key={f} to={href(cur, { format: f })} active={format === f}>
                {f}
              </Chip>
            ))}
          </nav>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="overflow-hidden rounded-xl border border-gray-200 shadow-card lg:sticky lg:top-20">
          <GamesMap
            pins={pins}
            center={center}
            zoom={zoom}
            fit={pins.length > 1}
            className="h-72 lg:h-[calc(100vh-14rem)] lg:min-h-96"
          />
        </div>
        <section aria-label="Games" className="space-y-3">
          <p className="text-sm text-gray-500" aria-live="polite">
            {list.length} {list.length === 1 ? "game" : "games"}
            {city ? ` in ${cityName(city)}` : " in Texas"}
          </p>
          {list.length === 0 ? (
            <EmptyState
              icon={<CalendarX />}
              title="No games match"
              text="Try another city or date. Or start your own game."
              action={<ButtonLink href="/games/new">Armar un Fulbo</ButtonLink>}
            />
          ) : (
            list.map((g) => <GameCard key={g.id} game={g} userId={user?.id} />)
          )}
        </section>
      </div>
    </>
  );
}
