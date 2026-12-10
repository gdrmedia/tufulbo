import { Bone, ChipsSkeleton, PageHeaderSkeleton, SkeletonCard } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton />
      <ChipsSkeleton />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Bone className="h-72 rounded-xl lg:h-[28rem]" />
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} className="flex gap-4">
              <Bone className="hidden h-28 w-44 sm:block" />
              <div className="flex-1 space-y-2">
                <Bone className="h-4 w-1/3" />
                <Bone className="h-5 w-2/3" />
                <Bone className="h-4 w-1/2" />
                <Bone className="h-8 w-24" />
              </div>
            </SkeletonCard>
          ))}
        </div>
      </div>
    </>
  );
}
