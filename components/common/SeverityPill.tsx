import type { Severity } from "@/lib/mock/types";

const SEVERITY_STYLES: Record<Severity, string> = {
  NORMAL: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  WARNING: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  CRITICAL: "border-red-500/30 bg-red-500/10 text-red-400 animate-pulse",
};

export function SeverityPill({
  severity,
  className = "",
}: {
  severity: Severity;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${SEVERITY_STYLES[severity]} ${className}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {severity}
    </span>
  );
}
