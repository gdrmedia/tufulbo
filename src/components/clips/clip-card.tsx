import Link from "next/link";
import { Eye, Play } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { duration, relativeTime } from "@/lib/format";
import type { ClipRow } from "@/lib/clips/queries";
import { ClipPoster } from "./poster";

export function ClipThumb({ row, size = "md" }: { row: ClipRow; size?: "sm" | "md" }) {
  const { clip } = row;
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-gray-900">
      <ClipPoster posterUrl={clip.posterUrl} variant={clip.posterVariant} title={clip.title} className="transition-transform duration-300 group-hover:scale-105" />
      <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/25">
        <span className={`flex items-center justify-center rounded-full bg-white/90 text-gray-900 shadow ${size === "sm" ? "size-9" : "size-12"}`}>
          <Play className={size === "sm" ? "size-4" : "size-5"} fill="currentColor" aria-hidden="true" />
        </span>
      </div>
      <span className="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 py-0.5 text-xs font-semibold text-white tabular-nums">
        {duration(clip.durationSec)}
      </span>
    </div>
  );
}

export function ClipCard({ row }: { row: ClipRow }) {
  const { clip, user, game } = row;
  return (
    <Link
      href={`/clips/${clip.id}`}
      className="group block space-y-2 rounded-xl border border-gray-200 bg-white p-2.5 shadow-card transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <ClipThumb row={row} />
      <div className="space-y-1 px-1 pb-1">
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-gray-900">{clip.title}</h3>
        {game ? <p className="truncate text-xs font-medium text-brand-dark">{game.title}</p> : null}
        <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
          <span className="flex min-w-0 items-center gap-1.5">
            <Avatar user={user} size="xs" />
            <span className="truncate">{user.displayName}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <span className="flex items-center gap-1">
              <Eye className="size-3.5" aria-hidden="true" />
              {clip.views.toLocaleString("en-US")}
            </span>
            <span>{relativeTime(clip.createdAt)}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Compact row: 120px thumbnail, title and views. */
export function ClipRowCompact({ row }: { row: ClipRow }) {
  const { clip } = row;
  return (
    <Link
      href={`/clips/${clip.id}`}
      className="group flex gap-3 rounded-lg p-1.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <div className="relative aspect-video w-[120px] shrink-0 overflow-hidden rounded-md bg-gray-900">
        <ClipPoster posterUrl={clip.posterUrl} variant={clip.posterVariant} title={clip.title} />
        <span className="absolute right-1 bottom-1 rounded bg-black/75 px-1 py-px text-[11px] font-semibold text-white tabular-nums">
          {duration(clip.durationSec)}
        </span>
      </div>
      <div className="min-w-0 py-0.5">
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-gray-900 group-hover:text-brand-dark">{clip.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
          <Eye className="size-3.5" aria-hidden="true" />
          {clip.views.toLocaleString("en-US")} views
        </p>
      </div>
    </Link>
  );
}
