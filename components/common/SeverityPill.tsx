import type { Severity } from "@/lib/mock/types";

const SEVERITY_STYLES: Record<Severity, string> = {
  NORMAL: "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300/90",
  WARNING: "border-amber-500/25 bg-amber-500/[0.08] text-amber-300",
  CRITICAL: "border-red-500/25 bg-red-500/[0.08] text-red-300 animate-pulse",
};

const DOT_STYLES: Record<Severity, string> = {
  NORMAL: "bg-emerald-400/80",
  WARNING: "bg-amber-400",
  CRITICAL: "bg-red-400",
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
      className={`inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] ${SEVERITY_STYLES[severity]} ${className}`}
    >
      <span
        className={`size-1 rounded-full ${DOT_STYLES[severity]}`}
        aria-hidden="true"
      />
      {severity}
    </span>
  );
}
