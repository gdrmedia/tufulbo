import { Bone, PageHeaderSkeleton, SkeletonCard } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <SkeletonCard className="h-44 space-y-3 p-6">
            <Bone className="h-9 w-2/3" />
            <Bone className="h-4 w-1/2" />
          </SkeletonCard>
          <SkeletonCard className="h-32" />
          <SkeletonCard className="h-40" />
        </div>
        <div className="space-y-5">
          <SkeletonCard className="h-40" />
          <SkeletonCard className="h-64" />
        </div>
      </div>
    </>
  );
}
