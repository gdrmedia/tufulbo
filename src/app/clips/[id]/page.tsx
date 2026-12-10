import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardBody } from "@/components/ui/card";
import { relativeTime, duration } from "@/lib/format";
import { cityName } from "@/lib/cities";
import { getCurrentUser } from "@/lib/session";
import { bumpViews, getClip, relatedClips } from "@/lib/clips/queries";
import { ClipPoster } from "@/components/clips/poster";
import { ClipRowCompact } from "@/components/clips/clip-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const row = getClip((await params).id);
  return { title: row?.clip.title ?? "Clip" };
}

export default async function ClipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = getClip(id);
  if (!row) notFound();
  const me = await getCurrentUser();
  if (me?.id !== row.clip.userId) {
    bumpViews(id);
    row.clip.views += 1;
  }
  const { clip, user, game } = row;
  const related = relatedClips(id);

  return (
    <>
      <Link
        href="/clips"
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-600 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-brand"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to clips
      </Link>
      <div className="grid gap-6 lg:grid-cols-[1.8fr_1fr]">
        <div className="space-y-4">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-black shadow-card">
            {clip.videoUrl ? (
              <video
                controls
                playsInline
                preload="metadata"
                poster={clip.posterUrl ?? undefined}
                src={clip.videoUrl}
                className="h-full w-full"
              >
                Your browser cannot play this video.
              </video>
            ) : (
              <>
                <ClipPoster posterUrl={clip.posterUrl} variant={clip.posterVariant} title={clip.title} />
                <span className="absolute top-3 left-3 rounded bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
                  Demo clip
                </span>
                <span className="absolute right-3 bottom-3 rounded bg-black/75 px-2 py-0.5 text-xs font-semibold text-white tabular-nums">
                  {duration(clip.durationSec)}
                </span>
              </>
            )}
          </div>
          {!clip.videoUrl ? (
            <p className="text-sm text-gray-500">Demo clip. No video yet.</p>
          ) : null}
          <Card>
            <CardBody className="space-y-3 pt-4">
              <h1 className="text-xl font-bold tracking-tight text-gray-900">{clip.title}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
                <span className="flex items-center gap-2">
                  <Avatar user={user} size="sm" />
                  <span className="font-medium text-gray-900">{user.displayName}</span>
                  <span>· {cityName(user.city)}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="size-4" aria-hidden="true" />
                  {clip.views.toLocaleString("en-US")} views
                </span>
                <span>{relativeTime(clip.createdAt)}</span>
              </div>
              {game ? (
                <p className="text-sm">
                  From{" "}
                  <Link href={`/games/${game.id}`} className="font-medium text-brand-dark hover:underline">
                    {game.title}
                  </Link>
                </p>
              ) : null}
              {clip.description ? <p className="text-sm whitespace-pre-line text-gray-700">{clip.description}</p> : null}
            </CardBody>
          </Card>
        </div>
        <aside aria-label="More clips" className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">More clips</h2>
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
            {related.map((r) => (
              <ClipRowCompact key={r.clip.id} row={r} />
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
