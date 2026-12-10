import { getCurrentUser } from "@/lib/session";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getOrigin, getStats, inviteUrl } from "@/lib/tickets/data";
import { TicketsArt } from "./art";
import { ShareLink } from "./share-link";

export async function TicketsHomeWidget() {
  const user = await getCurrentUser();
  const stats = getStats(null);
  const origin = await getOrigin();
  const ended = stats?.ended ?? false;
  const url = user ? inviteUrl(origin, user.referralCode) : null;

  return (
    <Card tone="cream" className="relative flex min-h-[300px] flex-col overflow-hidden">
      <TicketsArt className="pointer-events-none absolute -right-8 -bottom-6 h-auto w-72 sm:w-80 lg:-right-12 lg:-bottom-10 lg:w-[25rem]" />
      <div className="relative z-10 flex flex-1 flex-col p-5">
        <h2 className="text-[32px] leading-tight font-extrabold text-gold">
          Win <span className="text-brand-dark">Match</span> Tickets
        </h2>
        <p className="mt-1 text-sm text-gray-800">
          {ended ? "Ended, winner announced soon." : "Share your link to enter. Free entry."}
        </p>
        <div className="mt-4">
          {url && !ended ? (
            <ShareLink url={url} display={url.replace(/^https?:\/\//, "")} compact />
          ) : ended ? (
            <ButtonLink href="/tickets" variant="gold">
              See details
            </ButtonLink>
          ) : (
            <ButtonLink href="/signin?next=/tickets" variant="gold" className="h-auto min-h-10 py-2 whitespace-normal">
              Sign in to enter
            </ButtonLink>
          )}
        </div>
      </div>
    </Card>
  );
}
