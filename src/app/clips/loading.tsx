import { Bone, ChipsSkeleton, PageHeaderSkeleton, SkeletonCard } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton />
      <ChipsSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <SkeletonCard key={i} className="space-y-2 p-2.5">
            <Bone className="aspect-video w-full" />
            <Bone className="h-4 w-3/4" />
            <Bone className="h-3 w-1/2" />
          </SkeletonCard>
        ))}
      </div>
    </>
  );
}
