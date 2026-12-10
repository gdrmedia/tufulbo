import Link from "next/link";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { cityName } from "@/lib/cities";
import { money, relativeTime } from "@/lib/format";
import { conditionLabel } from "@/lib/marketplace/constants";
import type { Listing } from "@/db/schema/marketplace";
import { ListingImage } from "./art";

export function ListingCard({
  listing,
  seller,
}: {
  listing: Listing;
  seller: { displayName: string; avatarColor: string };
}) {
  return (
    <Link
      href={`/marketplace/${listing.id}`}
      className="group block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <ListingImage
          imageUrl={listing.imageUrl}
          category={listing.category}
          title={listing.title}
          className="transition-transform duration-300 group-hover:scale-105"
        />
        {listing.sold ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/55">
            <span className="-rotate-6 rounded-md border-2 border-white px-4 py-1 text-lg font-extrabold tracking-widest text-white">
              SOLD
            </span>
          </div>
        ) : null}
        <Badge tone="neutral" className="absolute top-2 left-2 bg-white/90 shadow-sm">
          {conditionLabel(listing.condition)}
        </Badge>
      </div>
      <div className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-gray-900">{listing.title}</h3>
          <span className="shrink-0 text-base font-bold text-brand-dark">{money(listing.priceCents)}</span>
        </div>
        <p className="flex items-center gap-1 text-xs text-gray-500">
          <MapPin className="size-3.5" aria-hidden="true" />
          {cityName(listing.city)}
        </p>
        <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
          <span className="flex min-w-0 items-center gap-1.5">
            <Avatar user={seller} size="xs" />
            <span className="truncate">{seller.displayName}</span>
          </span>
          <span className="shrink-0">{relativeTime(listing.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}
