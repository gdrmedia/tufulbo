import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page";
import { MatchRow } from "@/components/predictions/match-row";
import { LeaderboardCard, MyStatsCard } from "@/components/predictions/stats-cards";
import { wallClock } from "@/lib/predictions/clock";
import { getCurrentUser } from "@/lib/session";
import { getLeaderboard, getMatchViews, getUserPicks, getUserStats } from "@/lib/predictions/queries";

export const metadata: Metadata = { title: "Predictions" };

const TABS = [
  { id: "live", label: "Live now" },
  { id: "upcoming", label: "Upcoming" },
  { id: "results", label: "Results" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default async function PredictionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; board?: string }>;
}) {
  const sp = await searchParams;
  const tab: Tab = TABS.some((t) => t.id === sp.tab) ? (sp.tab as Tab) : "live";
  const board = sp.board === "all" ? "all" : "week";
  const now = wallClock();
  const user = await getCurrentUser();
  const views = getMatchViews(now);
  const list = tab === "live" ? views.live : tab === "upcoming" ? views.upcoming.slice(0, 20) : views.results.slice(0, 20);
  const picks = user ? getUserPicks(user.id, list.map((v) => v.match.id)) : new Map();
  const stats = user ? getUserStats(user.id, now) : null;
  const openPicks = user
    ? [...getUserPicks(user.id, [...views.live, ...views.upcoming].map((v) => v.match.id)).values()].filter((p) => p.status === "pending").length
    : undefined;
  const leaders = getLeaderboard(board, 8, now);
  const path = `/predictions${tab === "live" ? "" : `?tab=${tab}`}`;
  const counts = { live: views.live.length, upcoming: views.upcoming.length, results: views.results.length };

  return (
    <>
      <PageHeader title="Predictions" text="Pick winners on matches that run all day and night. Earn points. Build a streak." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <nav aria-label="Match lists" className="mb-4 flex gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-card">
            {TABS.map((t) => (
              <Link
                key={t.id}
                href={t.id === "live" ? `/predictions?board=${board}` : `/predictions?tab=${t.id}&board=${board}`}
                aria-current={tab === t.id ? "page" : undefined}
                className={clsx(
                  "flex-1 rounded-lg px-3 py-2 text-center text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand",
                  tab === t.id ? "bg-brand-dark text-white" : "text-gray-700 hover:bg-gray-100",
                )}
              >
                {t.label}
                <span className={clsx("ml-1.5 text-xs", tab === t.id ? "text-green-100" : "text-gray-400")}>
                  {counts[t.id]}
                </span>
              </Link>
            ))}
          </nav>
          {list.length === 0 ? (
            <EmptyState
              title={tab === "live" ? "No match is live right now" : "Nothing here yet"}
              text={tab === "live" ? "The next kickoff is soon. Check Upcoming." : "Check back in a minute."}
            />
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {list.map((v) => (
                <MatchRow
                  key={v.match.id}
                  view={v}
                  myPick={picks.get(v.match.id)}
                  signedIn={!!user}
                  next={path}
                  now={now}
                />
              ))}
            </ul>
          )}
        </div>
        <aside className="flex flex-col gap-4">
          <MyStatsCard stats={stats} weekRank={stats?.weekRank ?? null} signedIn={!!user} next={path} openPicks={openPicks} />
          <LeaderboardCard
            rows={leaders}
            range={board}
            meId={user?.id}
            hrefFor={(r) => `/predictions?${tab === "live" ? "" : `tab=${tab}&`}board=${r}`}
          />
        </aside>
      </div>
    </>
  );
}
