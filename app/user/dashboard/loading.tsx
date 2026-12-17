import { SkeletonCard } from "@/components/common/SkeletonCard";

export default function DashboardLoading() {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="h-20 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="h-56 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60 xl:col-span-7" />
        <div className="h-56 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60 xl:col-span-5" />
      </div>
    </div>
  );
}
