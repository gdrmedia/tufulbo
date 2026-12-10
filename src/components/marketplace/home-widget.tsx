import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { BallIcon } from "@/components/ui/logo";
import { money } from "@/lib/format";
import { homeListings } from "@/lib/marketplace/queries";
import type { Listing } from "@/db/schema/marketplace";
import { ListingImage } from "./art";

/** Two items from different categories (cleats and a jersey first). */
function pickGear(all: Listing[]): Listing[] {
  const out: Listing[] = [];
  for (const cat of ["cleats", "jerseys"]) {
    const hit = all.find((l) => l.category === cat);
    if (hit) out.push(hit);
  }
  for (const l of all) {
    if (out.length >= 2) break;
    if (!out.includes(l) && !out.some((o) => o.category === l.category)) out.push(l);
  }
  for (const l of all) {
    if (out.length >= 2) break;
    if (!out.includes(l)) out.push(l);
  }
  return out.slice(0, 2);
}

export function GearTiles() {
  return <GearTilesView items={pickGear(homeListings(40))} />;
}

export function GearTilesView({ items }: { items: Listing[] }) {
  if (items.length === 0) return <p className="text-sm text-gray-500">No gear yet.</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {items.map((l) => (
        <div key={l.id} className="flex h-[110px] overflow-hidden rounded-lg border border-gray-200 bg-white">
          <Link
            href={`/marketplace/${l.id}`}
            tabIndex={-1}
            aria-hidden="true"
            className="block w-[42%] shrink-0 bg-white"
          >
            <ListingImage imageUrl={l.imageUrl} category={l.category} title={l.title} plain />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col p-2 pl-1.5">
            <Link href={`/marketplace/${l.id}`} className="line-clamp-2 rounded text-sm leading-snug font-medium text-gray-900 hover:text-brand-dark">
              {l.title}
            </Link>
            <div className="mt-auto flex items-end justify-between gap-1">
              <span className="text-base font-bold text-gray-900">{money(l.priceCents)}</span>
              <Link
                href={`/marketplace/${l.id}`}
                aria-label={`View ${l.title}`}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
              >
                <ShoppingCart className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MarketplaceHomeWidget() {
  return (
    <Card>
      <CardHeader icon={<BallIcon className="size-5" />} title="Gear" href="/marketplace" />
      <CardBody>
        <GearTiles />
      </CardBody>
    </Card>
  );
}
