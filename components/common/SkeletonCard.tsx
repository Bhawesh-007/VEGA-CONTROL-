export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl border border-line bg-panel p-4 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-white/[0.05]" />
          <div className="space-y-1.5">
            <div className="h-3 w-24 rounded bg-white/[0.06]" />
            <div className="h-2 w-14 rounded bg-white/[0.04]" />
          </div>
        </div>
        <div className="h-4 w-14 rounded-md bg-white/[0.04]" />
      </div>
      <div className="mt-5 h-7 w-20 rounded bg-white/[0.06]" />
      <div className="mt-2 h-2.5 w-28 rounded bg-white/[0.04]" />
      <div className="mt-4 h-9 w-full rounded bg-white/[0.03]" />
    </div>
  );
}
