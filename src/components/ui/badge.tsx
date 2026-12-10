import clsx from "clsx";
import type { ReactNode } from "react";

type Tone = "neutral" | "green" | "gold" | "red" | "blue";

const tones: Record<Tone, string> = {
  neutral: "bg-gray-100 text-gray-700",
  green: "bg-green-100 text-green-800",
  gold: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
  blue: "bg-sky-100 text-sky-800",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Green pulsing "LIVE" pill. */
export function LiveBadge({ className }: { className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded bg-[#15803d] px-2 py-0.5 text-[11px] font-bold tracking-wide text-white",
        className,
      )}
    >
      <span className="size-1.5 animate-pulse rounded-full bg-white" />
      LIVE
    </span>
  );
}

/** Green "HIGHLIGHTED" tag, for the featured game. */
export function HighlightedBadge({ className }: { className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded bg-brand-dark px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white",
        className,
      )}
    >
      HIGHLIGHTED
    </span>
  );
}
