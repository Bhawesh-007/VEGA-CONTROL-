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
  iconClass: string;
  spark: number[];
  sparkColor: string;
  severity: Severity;
  delta?: KpiDelta | null;
  highlight?: boolean;
  batteryPct?: number | null;
  criticalValue?: boolean;
}

export function KpiCard({
  id,
  label,
  sensor,
  value,
  unit,
  icon: Icon,
  iconClass,
  spark,
  sparkColor,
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
      className={`relative flex flex-col rounded-xl border bg-slate-900/60 p-4 transition-all duration-300 ${
        highlight
          ? "border-sky-400/70 ring-2 ring-sky-400/40"
          : "border-slate-800/80 hover:border-slate-700"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
          >
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-200">
              {label}
            </p>
            <p className="truncate text-[11px] text-slate-500">{sensor}</p>
          </div>
        </div>
        <SeverityPill severity={severity} />
      </div>

      <div className="mt-4 flex items-end gap-1.5">
        <span
          className={`text-3xl font-semibold leading-none tracking-tight tabular-nums ${
            criticalValue ? "text-red-400" : "text-slate-50"
          }`}
        >
          {value}
        </span>
        {unit ? <span className="mb-0.5 text-sm text-slate-400">{unit}</span> : null}
      </div>

      {delta && DeltaIcon ? (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-400">
          <DeltaIcon className="size-3.5 shrink-0" aria-hidden="true" />
          {delta.formatted}
        </p>
      ) : (
        <p className="mt-1.5 text-[11px] text-slate-500">Current reading</p>
      )}

      {typeof batteryPct === "number" ? (
        <div className="mt-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400"
              style={{ width: `${batteryPct}%` }}
            />
          </div>
          <p className="mt-1 text-[10px] text-slate-500">
            ≈ {batteryPct}% · 3S pack
          </p>
        </div>
      ) : null}

      <div className="mt-3 h-10 w-full">
        {sparkData.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={sparkData}
              margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
            >
              <Line
                type="monotone"
                dataKey="v"
                stroke={sparkColor}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center text-[10px] text-slate-600">
            No history yet
          </div>
        )}
      </div>
    </article>
  );
}
