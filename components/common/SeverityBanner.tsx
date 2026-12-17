import { CircleAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import type { Severity } from "@/lib/mock/types";

const BANNER_STYLES: Record<Severity, string> = {
  NORMAL: "border-line bg-panel",
  WARNING: "border-amber-500/20 bg-amber-500/[0.035]",
  CRITICAL: "border-red-500/25 bg-red-500/[0.05] animate-pulse",
};

const ICON_STYLES: Record<Severity, string> = {
  NORMAL: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  WARNING: "border-amber-500/25 bg-amber-500/10 text-amber-400",
  CRITICAL: "border-red-500/25 bg-red-500/10 text-red-400",
};

const TITLE_STYLES: Record<Severity, string> = {
  NORMAL: "text-emerald-300",
  WARNING: "text-amber-300",
  CRITICAL: "text-red-300",
};

export function SeverityBanner({
  severity,
  message,
  meta,
}: {
  severity: Severity;
  message: string;
  meta?: string;
}) {
  const Icon =
    severity === "NORMAL"
      ? ShieldCheck
      : severity === "WARNING"
        ? TriangleAlert
        : CircleAlert;

  return (
    <section
      role="status"
      aria-live="polite"
      className={`flex flex-col gap-3 rounded-xl border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${BANNER_STYLES[severity]}`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${ICON_STYLES[severity]}`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
            Overall status
          </p>
          <p className="mt-0.5 text-[13px] leading-snug text-muted">
            <span
              className={`font-semibold tracking-wide ${TITLE_STYLES[severity]}`}
            >
              {severity}
            </span>
            <span className="text-white/20"> — </span>
            {message}
          </p>
        </div>
      </div>
      {meta ? (
        <p className="shrink-0 pl-11 font-mono text-[11px] text-faint sm:pl-0 sm:text-right">
          {meta}
        </p>
      ) : null}
    </section>
  );
}
