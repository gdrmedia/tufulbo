import Link from "next/link";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { BallIcon } from "@/components/ui/logo";
import { ClipThumbs } from "@/components/clips/home-widget";
import { GearTiles } from "./home-widget";

/** Combined "Gear & Clips" home card. */
export function GearAndClipsHomeWidget() {
  return (
    <Card>
      <CardHeader icon={<BallIcon className="size-5" />} title="Gear & Clips" href="/marketplace" />
      <CardBody className="space-y-4">
        <GearTiles />
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Pickup Game Highlights</h3>
            <Link href="/clips" className="text-sm text-gray-500 hover:text-brand-dark">
              View all
            </Link>
          </div>
          <ClipThumbs />
        </div>
      </CardBody>
    </Card>
  );
}
