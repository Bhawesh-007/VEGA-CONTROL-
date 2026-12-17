import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  className = "",
  iconClassName = "border border-slate-800 bg-slate-900/70 text-slate-500",
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <div
      className={`flex h-full min-h-[200px] flex-col items-center justify-center gap-2 px-4 py-10 text-center ${className}`}
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${iconClassName}`}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-slate-300">{title}</p>
      {description ? <p className="max-w-sm text-xs text-slate-500">{description}</p> : null}
    </div>
  );
}
