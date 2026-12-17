import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  className = "",
  iconClassName = "border border-line bg-panel-raised text-faint",
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <div
      className={`flex h-full min-h-[180px] flex-col items-center justify-center gap-2 px-4 py-8 text-center ${className}`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="text-xs font-medium text-muted">{title}</p>
      {description ? (
        <p className="max-w-xs text-[11px] leading-relaxed text-faint">
          {description}
        </p>
      ) : null}
    </div>
  );
}
