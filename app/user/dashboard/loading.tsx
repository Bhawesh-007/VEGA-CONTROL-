import { SkeletonCard } from "@/components/common/SkeletonCard";

export default function DashboardLoading() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-2.5 w-24 animate-pulse rounded bg-white/[0.05]" />
          <div className="h-7 w-40 animate-pulse rounded bg-white/[0.07]" />
          <div className="h-3 w-72 max-w-full animate-pulse rounded bg-white/[0.04]" />
        </div>
      </div>
      <div className="h-[68px] animate-pulse rounded-xl border border-line bg-panel" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="h-56 animate-pulse rounded-xl border border-line bg-panel xl:col-span-7" />
        <div className="h-56 animate-pulse rounded-xl border border-line bg-panel xl:col-span-5" />
      </div>
    </div>
  );
}
