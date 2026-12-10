import clsx from "clsx";

/** Gray pulsing block for loading states. */
export function Bone({ className }: { className?: string }) {
  return <div aria-hidden="true" className={clsx("animate-pulse rounded-md bg-gray-200", className)} />;
}

export function SkeletonCard({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div aria-hidden="true" className={clsx("rounded-xl border border-gray-200 bg-white p-4 shadow-card", className)}>
      {children}
    </div>
  );
}

/** Page title + text placeholder, plus a live region so screen readers hear "Loading". */
export function PageHeaderSkeleton() {
  return (
    <div className="mb-5">
      <p role="status" className="sr-only">
        Loading
      </p>
      <Bone className="h-7 w-48" />
      <Bone className="mt-2 h-4 w-72 max-w-full" />
    </div>
  );
}

export function ChipsSkeleton({ n = 5 }: { n?: number }) {
  return (
    <div className="mb-5 flex gap-2 overflow-hidden">
      {Array.from({ length: n }, (_, i) => (
        <Bone key={i} className="h-10 w-24 shrink-0 rounded-full" />
      ))}
    </div>
  );
}
