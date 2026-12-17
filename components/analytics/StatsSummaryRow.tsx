import type { LucideIcon } from "lucide-react";
import { Database, Gauge, ShieldAlert, Thermometer } from "lucide-react";
import { averageOf, severityCounts } from "@/lib/analytics";
import { formatNumber } from "@/lib/format";
import type { Reading } from "@/lib/mock/types";

interface Stat {
  label: string;
  value: string;
  unit: string;
  hint: string;
  icon: LucideIcon;
  accent: string;
}

export function StatsSummaryRow({ readings }: { readings: Reading[] }) {
  const avgSurface = averageOf(readings.map((reading) => reading.surfaceTemperatureC));
  const maxGas =
    readings.length > 0 ? Math.max(...readings.map((reading) => reading.gasAdc)) : null;
  const counts = severityCounts(readings);

  const stats: Stat[] = [
    {
      label: "Avg surface temp",
      value: avgSurface == null ? "--" : formatNumber(avgSurface, 1),
      unit: "°C",
      hint: "MLX90614 · mean across range",
      icon: Thermometer,
      accent: "bg-cyan-500/10 text-cyan-400 ring-cyan-500/20",
    },
    {
      label: "Peak gas / smoke",
      value: maxGas == null ? "--" : formatNumber(maxGas, 0),
      unit: "ADC",
      hint: "MQ-2 · highest raw reading",
      icon: Gauge,
      accent: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
    },
    {
      label: "Critical events",
      value: formatNumber(counts.CRITICAL, 0),
      unit: counts.CRITICAL === 1 ? "reading" : "readings",
      hint:
        counts.CRITICAL > 0
          ? "Flagged CRITICAL in this range"
          : "No critical flags in this range",
      icon: ShieldAlert,
      accent:
        counts.CRITICAL > 0
          ? "bg-red-500/10 text-red-400 ring-red-500/20"
          : "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
    },
    {
      label: "Readings in range",
      value: formatNumber(readings.length, 0),
      unit: "total",
      hint: "6 checkpoints · mock patrol",
      icon: Database,
      accent: "bg-slate-500/10 text-slate-300 ring-slate-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                {stat.label}
              </p>
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg ring-1 ${stat.accent}`}
              >
                <Icon className="size-3.5" />
              </span>
            </div>
            <p className="mt-2 flex items-baseline gap-1.5 font-mono">
              <span className="text-2xl font-semibold tabular-nums text-slate-100">
                {stat.value}
              </span>
              <span className="text-xs text-slate-500">{stat.unit}</span>
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{stat.hint}</p>
          </div>
        );
      })}
    </div>
  );
}
