import { Trophy } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Countdown } from "@/components/ui/countdown";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page";
import { TicketsArt } from "@/components/tickets/art";
import { ShareLink } from "@/components/tickets/share-link";
import { getOrigin, getStats, inviteUrl, topReferrers } from "@/lib/tickets/data";

export const dynamic = "force-dynamic";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-center">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}

export default async function TicketsPage() {
  const user = await getCurrentUser();
  const stats = getStats(user?.id ?? null);
  if (!stats) {
    return (
      <>
        <PageHeader title="Win Tickets" />
        <EmptyState title="No giveaway right now" text="Check back soon." />
      </>
    );
  }
  const { giveaway, ended } = stats;
  const origin = await getOrigin();
  const url = user ? inviteUrl(origin, user.referralCode) : null;
  const leaders = topReferrers(10);
  const endDate = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(giveaway.endsAt);

  return (
    <>
      <PageHeader title="Win Tickets" text="Share your link. Win match tickets." />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card tone="cream" className="overflow-hidden">
            <div className="flex items-center gap-4 p-6">
              <div className="min-w-0 flex-1">
                <h2 className="text-4xl leading-tight font-extrabold text-gold">
                  {giveaway.title.replace(/ Tickets$/, "")} <span className="text-brand-dark">Tickets</span>
                </h2>
                <p className="mt-2 text-gray-800">{giveaway.prize}</p>
                <p className="mt-3 text-sm text-gray-600">
                  {ended ? (
                    <span className="font-semibold text-gray-900">Ended, winner announced soon</span>
                  ) : (
                    <>
                      Ends in <Countdown endsAt={giveaway.endsAt.getTime()} className="font-semibold text-gray-900 tabular-nums" />
                    </>
                  )}
                </p>
              </div>
              <TicketsArt className="hidden h-auto w-56 shrink-0 sm:block" />
            </div>
          </Card>

          <Card>
            <CardHeader title="Your link" />
            <CardBody>
              {user && url ? (
                <>
                  <ShareLink url={url} showCopy />
                  <p className="mt-2 text-sm text-gray-600">
                    Every friend who joins with your link gives you 1 more entry.
                  </p>
                </>
              ) : (
                <div className="flex flex-col items-start gap-3">
                  <p className="text-gray-700">Sign in to get your link. Your first entry is free.</p>
                  <ButtonLink href="/signin?next=/tickets" variant="gold">
                    Sign in to get your link
                  </ButtonLink>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Rules" />
            <CardBody>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-gray-700">
                <li>Free entry when you join. No purchase needed.</li>
                <li>Get +1 entry for each friend who joins with your link.</li>
                <li>The giveaway ends on {endDate}.</li>
                <li>We pick a winner at random after the end date.</li>
                <li>You must live in the US and be 18 or older.</li>
              </ul>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Your entries" />
            <CardBody>
              {user ? (
                <div className="grid grid-cols-2 gap-3">
                  <Stat label="My entries" value={stats.myEntries} />
                  <Stat label="Friends joined" value={stats.myReferrals} />
                </div>
              ) : (
                <p className="text-sm text-gray-600">Sign in to see your entries.</p>
              )}
              <p className="mt-3 text-center text-sm text-gray-600">
                <span className="font-semibold text-gray-900">{stats.totalEntries}</span> entries in total
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={<Trophy />} title="Top referrers" />
            <CardBody>
              {leaders.length === 0 ? (
                <p className="text-sm text-gray-600">No referrals yet. Be the first.</p>
              ) : (
                <ol className="divide-y divide-gray-100">
                  {leaders.map((l, i) => (
                    <li key={l.id} className="flex items-center gap-3 py-2">
                      <span className="w-5 text-sm font-semibold text-gray-500">{i + 1}</span>
                      <Avatar user={l} size="sm" />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-900">{l.displayName}</span>
                      <span className="text-sm text-gray-600">
                        {l.referrals} {Number(l.referrals) === 1 ? "friend" : "friends"}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
