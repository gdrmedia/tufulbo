import { Bone, ChipsSkeleton, PageHeaderSkeleton, SkeletonCard } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton />
      <ChipsSkeleton />
      <Bone className="mb-6 h-16 w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <SkeletonCard key={i} className="space-y-2 p-2.5">
            <Bone className="aspect-[4/3] w-full" />
            <Bone className="h-4 w-3/4" />
            <Bone className="h-4 w-1/3" />
          </SkeletonCard>
        ))}
      </div>
    </>
  );
}
