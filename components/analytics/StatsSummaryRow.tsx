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
  alert?: boolean;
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
    },
    {
      label: "Peak gas / smoke",
      value: maxGas == null ? "--" : formatNumber(maxGas, 0),
      unit: "ADC",
      hint: "MQ-2 · highest raw reading",
      icon: Gauge,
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
      alert: counts.CRITICAL > 0,
    },
    {
      label: "Readings in range",
      value: formatNumber(readings.length, 0),
      unit: "total",
      hint: "6 checkpoints · mock patrol",
      icon: Database,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-xl border border-line bg-panel p-4 sm:p-[18px]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                {stat.label}
              </p>
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg border ${
                  stat.alert
                    ? "border-red-500/25 bg-red-500/10 text-red-400"
                    : "border-line bg-panel-raised text-muted"
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 flex items-baseline gap-1.5">
              <span className="text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
                {stat.value}
              </span>
              <span className="text-[11px] text-faint">{stat.unit}</span>
            </p>
            <p className="mt-2 text-[11px] text-faint">{stat.hint}</p>
          </div>
        );
      })}
    </div>
  );
}
