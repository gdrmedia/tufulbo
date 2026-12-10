import { Bone, SkeletonCard } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
      <p role="status" className="sr-only">
        Loading
      </p>
      <SkeletonCard className="hidden space-y-2 lg:block">
        {Array.from({ length: 6 }, (_, i) => (
          <Bone key={i} className="h-9 w-full" />
        ))}
      </SkeletonCard>
      <SkeletonCard className="h-[32rem] space-y-3">
        <Bone className="h-6 w-40" />
        <Bone className="h-10 w-2/3" />
        <Bone className="ml-auto h-10 w-1/2" />
        <Bone className="h-10 w-3/5" />
      </SkeletonCard>
    </div>
  );
}
