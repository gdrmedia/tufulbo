import Link from "next/link";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { homeClips } from "@/lib/clips/queries";
import { ClipThumb } from "./clip-card";

export function ClipThumbs() {
  const rows = homeClips(2);
  if (rows.length === 0) return <p className="text-sm text-gray-500">No clips yet.</p>;
  return (
    <div className="grid grid-cols-2 gap-3">
      {rows.map((r) => (
        <Link
          key={r.clip.id}
          href={`/clips/${r.clip.id}`}
          className="group block space-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ClipThumb row={r} size="sm" />
          <p className="line-clamp-1 text-xs font-medium text-gray-800">{r.clip.title}</p>
        </Link>
      ))}
    </div>
  );
}

export function ClipsHomeWidget() {
  return (
    <Card>
      <CardHeader title="Pickup Game Highlights" href="/clips" />
      <CardBody>
        <ClipThumbs />
      </CardBody>
    </Card>
  );
}
