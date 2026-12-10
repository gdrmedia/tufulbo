import { Suspense, type ReactNode } from "react";
import { GamesHomeMap, GamesHomeWidget } from "@/components/games/home-widget";
import { PredictionsHomeWidget } from "@/components/predictions/home-widget";
import { TicketsHomeWidget } from "@/components/tickets/home-widget";
import { GearAndClipsHomeWidget } from "@/components/marketplace/gear-and-clips-widget";

export const dynamic = "force-dynamic";

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`h-full min-h-64 animate-pulse rounded-xl border border-gray-200 bg-white shadow-card ${className}`}
      aria-hidden="true"
    />
  );
}

/** Grid cell: stretches its card to the row height and streams in on its own. */
function Cell({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 [&>section]:h-full ${className}`}>
      <Suspense fallback={<Skeleton />}>{children}</Suspense>
    </div>
  );
}

export default function Home() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
      <Cell className="order-1 lg:order-2 lg:col-span-6">
        <GamesHomeWidget />
      </Cell>
      <Cell className="order-2 lg:order-1 lg:col-span-6">
        <GamesHomeMap />
      </Cell>
      <Cell className="order-3 lg:col-span-4">
        <PredictionsHomeWidget />
      </Cell>
      <Cell className="order-4 lg:col-span-4">
        <TicketsHomeWidget />
      </Cell>
      <Cell className="order-5 md:col-span-2 lg:col-span-4">
        <GearAndClipsHomeWidget />
      </Cell>
    </div>
  );
}
