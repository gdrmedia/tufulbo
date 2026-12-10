import { Bone, SkeletonCard } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
      <p role="status" className="sr-only">
        Loading
      </p>
      <SkeletonCard className="h-80 lg:col-span-6 lg:order-2">
        <Bone className="h-6 w-56" />
        <Bone className="mt-4 h-24 w-full" />
        <Bone className="mt-3 h-24 w-full" />
      </SkeletonCard>
      <Bone className="h-80 rounded-xl lg:order-1 lg:col-span-6" />
      <SkeletonCard className="h-80 lg:col-span-4" />
      <SkeletonCard className="h-80 lg:col-span-4" />
      <SkeletonCard className="h-80 md:col-span-2 lg:col-span-4" />
    </div>
  );
}
