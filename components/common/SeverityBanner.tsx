import { CircleAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import type { Severity } from "@/lib/mock/types";

const BANNER_STYLES: Record<Severity, string> = {
  NORMAL: "border-emerald-500/30 bg-emerald-500/10",
  WARNING: "border-amber-500/30 bg-amber-500/10",
  CRITICAL: "border-red-500/30 bg-red-500/10 animate-pulse",
};

const ICON_STYLES: Record<Severity, string> = {
  NORMAL: "bg-emerald-500/15 text-emerald-400",
  WARNING: "bg-amber-500/15 text-amber-400",
  CRITICAL: "bg-red-500/15 text-red-400",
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
      className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${BANNER_STYLES[severity]}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${ICON_STYLES[severity]}`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Overall status
          </p>
          <p className="mt-0.5 text-sm text-slate-200">
            <span className={`font-semibold ${TITLE_STYLES[severity]}`}>
              {severity}
            </span>
            <span className="text-slate-400"> — </span>
            {message}
          </p>
        </div>
      </div>
      {meta ? (
        <p className="shrink-0 text-xs text-slate-400 sm:text-right">{meta}</p>
      ) : null}
    </section>
  );
}
