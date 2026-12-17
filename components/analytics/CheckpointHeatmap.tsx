"use client";

import { Fragment, useMemo, useState } from "react";
import { buildHeatmap, METRIC_BY_KEY } from "@/lib/analytics";
import { formatHour, formatNumber } from "@/lib/format";
import { CHECKPOINTS } from "@/lib/mock/checkpoints";
import type { CheckpointId, Reading } from "@/lib/mock/types";

export interface HeatmapSelection {
  checkpoint: CheckpointId;
  hour: number;
}

const HEATMAP_METRICS = ["surfaceTemperatureC", "gasAdc"] as const;
type HeatmapMetric = (typeof HEATMAP_METRICS)[number];

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

const HEAT_STOPS: Array<{ at: number; rgb: [number, number, number] }> = [
  { at: 0, rgb: [63, 63, 70] },
  { at: 0.6, rgb: [245, 158, 11] },
  { at: 1, rgb: [239, 68, 68] },
];

function heatColor(ratio: number): string {
  const clamped = Math.min(1, Math.max(0, ratio));
  let lower = HEAT_STOPS[0];
  let upper = HEAT_STOPS[HEAT_STOPS.length - 1];
  for (let index = 0; index < HEAT_STOPS.length - 1; index++) {
    if (clamped >= HEAT_STOPS[index].at && clamped <= HEAT_STOPS[index + 1].at) {
      lower = HEAT_STOPS[index];
      upper = HEAT_STOPS[index + 1];
      break;
    }
  }
  const span = upper.at - lower.at || 1;
  const position = (clamped - lower.at) / span;
  const rgb = lower.rgb.map((channel, index) =>
    Math.round(channel + (upper.rgb[index] - channel) * position),
  );
  return `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`;
}

export function CheckpointHeatmap({
  readings,
  selectedCell,
  onSelectCell,
}: {
  readings: Reading[];
  selectedCell: HeatmapSelection | null;
  onSelectCell: (cell: HeatmapSelection | null) => void;
}) {
  const [metricKey, setMetricKey] = useState<HeatmapMetric>("surfaceTemperatureC");
  const metric = METRIC_BY_KEY[metricKey];
  const matrix = useMemo(() => buildHeatmap(readings, metricKey), [readings, metricKey]);

  const values = matrix
    .flat()
    .map((cell) => cell.value)
    .filter((value): value is number => value != null);
  const min = values.length > 0 ? Math.min(...values) : 0;
  const max = values.length > 0 ? Math.max(...values) : 1;

  const handleCellClick = (checkpoint: CheckpointId, hour: number) => {
    if (
      selectedCell &&
      selectedCell.checkpoint === checkpoint &&
      selectedCell.hour === hour
    ) {
      onSelectCell(null);
    } else {
      onSelectCell({ checkpoint, hour });
    }
  };

  return (
    <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-medium text-ink">Checkpoint heatmap</h2>
          <p className="mt-0.5 text-[11px] text-faint">
            {metric.sensor} · average {metric.label.toLowerCase()} by checkpoint × hour (UTC)
            · click a cell to filter the history table
          </p>
        </div>
        <div
          role="group"
          aria-label="Heatmap metric"
          className="inline-flex rounded-lg border border-line bg-canvas p-0.5"
        >
          {HEATMAP_METRICS.map((option) => {
            const active = option === metricKey;
            const definition = METRIC_BY_KEY[option];
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setMetricKey(option)}
                className={`rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/25 ${
                  active
                    ? "bg-white/[0.08] text-ink"
                    : "text-faint hover:text-muted"
                }`}
              >
                {definition.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[84px_repeat(24,minmax(0,1fr))] gap-1">
            <div />
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="pb-1.5 text-center font-mono text-[9px] text-faint"
              >
                {hour % 3 === 0 ? formatHour(hour) : ""}
              </div>
            ))}

            {CHECKPOINTS.map((checkpoint, row) => (
              <Fragment key={checkpoint.id}>
                <div className="flex items-center pr-2 text-[11px] font-medium text-muted">
                  {checkpoint.shortName}
                </div>
                {HOURS.map((hour) => {
                  const cell = matrix[row][hour];
                  const isSelected =
                    selectedCell?.checkpoint === checkpoint.id &&
                    selectedCell.hour === hour;
                  const ratio =
                    cell.value == null
                      ? 0
                      : max === min
                        ? 0.5
                        : (cell.value - min) / (max - min);
                  const valueLabel =
                    cell.value == null
                      ? "no readings"
                      : `${formatNumber(cell.value, metric.decimals)} ${metric.unit}`;

                  return (
                    <button
                      key={hour}
                      type="button"
                      disabled={cell.value == null}
                      aria-pressed={isSelected}
                      aria-label={`${checkpoint.name} at ${formatHour(hour)} UTC: ${valueLabel}`}
                      title={`${checkpoint.name} · ${formatHour(hour)} UTC — ${valueLabel}`}
                      onClick={() => handleCellClick(checkpoint.id, hour)}
                      className={`aspect-square min-h-4 rounded-[3px] border transition ${
                        cell.value == null
                          ? "cursor-default border-line bg-white/[0.025]"
                          : "border-transparent hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-300"
                      } ${
                        isSelected
                          ? "ring-2 ring-zinc-100 ring-offset-1 ring-offset-panel"
                          : ""
                      }`}
                      style={
                        cell.value == null
                          ? undefined
                          : { backgroundColor: heatColor(ratio) }
                      }
                    />
                  );
                })}
              </Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-[10px] text-faint">
        <span className="font-mono tabular-nums text-muted">
          {formatNumber(min, metric.decimals)} {metric.unit}
        </span>
        <span
          aria-hidden="true"
          className="h-2 w-40 rounded-sm"
          style={{
            background:
              "linear-gradient(90deg, rgb(63 63 70) 0%, rgb(245 158 11) 60%, rgb(239 68 68) 100%)",
          }}
        />
        <span className="font-mono tabular-nums text-muted">
          {formatNumber(max, metric.decimals)} {metric.unit}
        </span>
        <span className="ml-auto">Hours shown in UTC · darker cells = fewer / no readings</span>
      </div>
    </section>
  );
}
