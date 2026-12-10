import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, MessageCircle } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { cityName } from "@/lib/cities";
import { money, relativeTime } from "@/lib/format";
import { getCurrentUser } from "@/lib/session";
import { categoryLabel, conditionLabel } from "@/lib/marketplace/constants";
import { messageSeller } from "@/lib/marketplace/actions";
import { getListing } from "@/lib/marketplace/queries";
import { ListingImage } from "@/components/marketplace/art";
import { OwnerActions } from "@/components/marketplace/owner-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const row = getListing((await params).id);
  return { title: row?.listing.title ?? "Listing" };
}

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = getListing(id);
  if (!row) notFound();
  const { listing, seller } = row;
  const user = await getCurrentUser();
  const isOwner = user?.id === seller.id;

  return (
    <>
      <Link
        href="/marketplace"
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-brand"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to marketplace
      </Link>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-gray-200 bg-gray-100 shadow-card">
          <ListingImage imageUrl={listing.imageUrl} category={listing.category} title={listing.title} />
          {listing.sold ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/55">
              <span className="-rotate-6 rounded-md border-4 border-white px-8 py-2 text-4xl font-extrabold tracking-widest text-white">
                SOLD
              </span>
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          <Card>
            <CardBody className="space-y-4 pt-4">
              <div className="flex flex-wrap gap-2">
                <Badge tone="green">{categoryLabel(listing.category)}</Badge>
                <Badge>{conditionLabel(listing.condition)}</Badge>
                {listing.sold ? <Badge tone="red">Sold</Badge> : null}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">{listing.title}</h1>
              <p className="text-3xl font-extrabold text-brand-dark">{money(listing.priceCents)}</p>
              <p className="flex items-center gap-1.5 text-sm text-gray-600">
                <MapPin className="size-4" aria-hidden="true" />
                {cityName(listing.city)} · Posted {relativeTime(listing.createdAt)}
              </p>
              {listing.description ? (
                <p className="text-sm whitespace-pre-line text-gray-700">{listing.description}</p>
              ) : null}

              {isOwner ? (
                <OwnerActions id={listing.id} sold={listing.sold} />
              ) : listing.sold ? (
                <p className="rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-600">This item is sold.</p>
              ) : (
                <form action={messageSeller.bind(null, listing.id)}>
                  <Button type="submit" size="lg" className="w-full">
                    <MessageCircle className="size-5" aria-hidden="true" /> Message seller
                  </Button>
                </form>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-3 pt-4">
              <Avatar user={seller} size="lg" />
              <div>
                <p className="text-xs text-gray-500">Seller</p>
                <p className="font-semibold text-gray-900">
                  {seller.displayName}
                  {isOwner ? " (you)" : ""}
                </p>
                <p className="text-sm text-gray-600">{cityName(seller.city)}</p>
              </div>
            </CardBody>
          </Card>
          <p className="text-xs text-gray-500">No payments on TuFulbo yet. Agree on price and pickup in chat.</p>
        </div>
      </div>
    </>
  );
}
