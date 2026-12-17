"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { SeverityPill } from "@/components/common/SeverityPill";
import type { Severity } from "@/lib/mock/types";

export interface KpiDelta {
  value: number;
  formatted: string;
}

export interface KpiCardProps {
  id: string;
  label: string;
  sensor: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
  spark: number[];
  severity: Severity;
  delta?: KpiDelta | null;
  highlight?: boolean;
  batteryPct?: number | null;
  criticalValue?: boolean;
}

/** Chrome stays monochrome; the sparkline only picks up hue for abnormal state. */
const SPARK_STROKE: Record<Severity, string> = {
  NORMAL: "#8b8b95",
  WARNING: "#fbbf24",
  CRITICAL: "#f87171",
};

export function KpiCard({
  id,
  label,
  sensor,
  value,
  unit,
  icon: Icon,
  spark,
  severity,
  delta,
  highlight = false,
  batteryPct,
  criticalValue = false,
}: KpiCardProps) {
  const sparkData = spark.map((v, index) => ({ index, v }));
  const DeltaIcon = delta
    ? delta.value > 0
      ? ArrowUpRight
      : delta.value < 0
        ? ArrowDownRight
        : Minus
    : null;

  return (
    <article
      id={`kpi-${id}`}
      className={`relative flex flex-col rounded-xl border bg-panel p-4 transition-colors duration-200 sm:p-[18px] ${
        highlight
          ? "border-white/25 bg-panel-raised ring-1 ring-white/10"
          : "border-line hover:border-line-strong"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-raised text-muted">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium leading-tight text-ink">
              {label}
            </p>
            <p className="mt-1 truncate font-mono text-[10px] uppercase tracking-[0.1em] leading-none text-faint">
              {sensor}
            </p>
          </div>
        </div>
        <SeverityPill severity={severity} className="shrink-0" />
      </div>

      <div className="mt-4 flex items-baseline gap-1.5 sm:mt-5">
        <span
          className={`text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums ${
            criticalValue ? "text-red-300" : "text-ink"
          }`}
        >
          {value}
        </span>
        {unit ? (
          <span className="text-xs font-normal text-faint">{unit}</span>
        ) : null}
      </div>

      {delta && DeltaIcon ? (
        <p className="mt-2 flex items-center gap-1 text-[11px] text-faint">
          <DeltaIcon className="size-3 shrink-0" aria-hidden="true" />
          {delta.formatted}
        </p>
      ) : (
        <p className="mt-2 text-[11px] text-faint">Current reading</p>
      )}

      {typeof batteryPct === "number" ? (
        <div className="mt-2.5">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-emerald-400/80"
              style={{ width: `${batteryPct}%` }}
            />
          </div>
          <p className="mt-1.5 font-mono text-[10px] text-faint">
            ≈ {batteryPct}% · 3S pack
          </p>
        </div>
      ) : null}

      <div className="mt-4 h-9 w-full">
        {sparkData.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={sparkData}
              margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
            >
              <Line
                type="monotone"
                dataKey="v"
                stroke={SPARK_STROKE[severity]}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center text-[10px] text-faint">
            No history yet
          </div>
        )}
      </div>
    </article>
  );
}
