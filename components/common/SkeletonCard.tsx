export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="size-9 rounded-lg bg-slate-800" />
          <div className="space-y-1.5">
            <div className="h-3 w-24 rounded bg-slate-800" />
            <div className="h-2.5 w-16 rounded bg-slate-800/70" />
          </div>
        </div>
        <div className="h-4 w-14 rounded-full bg-slate-800/70" />
      </div>
      <div className="mt-4 h-7 w-20 rounded bg-slate-800" />
      <div className="mt-2 h-2.5 w-28 rounded bg-slate-800/70" />
      <div className="mt-4 h-10 w-full rounded bg-slate-800/40" />
    </div>
  );
}
