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
  { at: 0, rgb: [22, 78, 99] },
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
    <section className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-slate-200">
            Checkpoint heatmap
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {metric.sensor} · average {metric.label.toLowerCase()} by checkpoint × hour (UTC)
            · click a cell to filter the history table
          </p>
        </div>
        <div
          role="group"
          aria-label="Heatmap metric"
          className="inline-flex rounded-lg border border-slate-800 bg-slate-950/60 p-1"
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
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-500/30"
                    : "text-slate-400 hover:text-slate-200"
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
                className="pb-1 text-center font-mono text-[9px] text-slate-600"
              >
                {hour % 3 === 0 ? formatHour(hour) : ""}
              </div>
            ))}

            {CHECKPOINTS.map((checkpoint, row) => (
              <Fragment key={checkpoint.id}>
                <div className="flex items-center pr-2 text-[11px] font-medium text-slate-400">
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
                          ? "cursor-default border-slate-800/70 bg-slate-900/30"
                          : "border-transparent hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400"
                      } ${
                        isSelected
                          ? "ring-2 ring-white ring-offset-1 ring-offset-slate-900"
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

      <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
        <span className="font-mono text-slate-400">
          {formatNumber(min, metric.decimals)} {metric.unit}
        </span>
        <span
          aria-hidden="true"
          className="h-2 w-40 rounded-full"
          style={{
            background:
              "linear-gradient(90deg, rgb(22 78 99) 0%, rgb(245 158 11) 60%, rgb(239 68 68) 100%)",
          }}
        />
        <span className="font-mono text-slate-400">
          {formatNumber(max, metric.decimals)} {metric.unit}
        </span>
        <span className="ml-auto">Hours shown in UTC · darker cells = fewer / no readings</span>
      </div>
    </section>
  );
}
