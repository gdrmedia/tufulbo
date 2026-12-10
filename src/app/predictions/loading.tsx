import { Bone, PageHeaderSkeleton, SkeletonCard } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <Bone className="mb-4 h-12 w-full rounded-xl" />
          <div className="grid gap-3 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <SkeletonCard key={i} className="h-40 space-y-3">
                <Bone className="h-12 w-full" />
                <Bone className="mx-auto h-8 w-28" />
              </SkeletonCard>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <SkeletonCard className="h-56" />
          <SkeletonCard className="h-72" />
        </div>
      </div>
    </>
  );
}
