"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Flame,
  History,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { SeverityPill } from "@/components/common/SeverityPill";
import { formatDateTime, formatHour, formatNumber } from "@/lib/format";
import { checkpointName } from "@/lib/mock/checkpoints";
import type { Reading } from "@/lib/mock/types";
import type { HeatmapSelection } from "./CheckpointHeatmap";

const PAGE_SIZE = 10;

const HEADERS: Array<{ label: string; title: string }> = [
  { label: "Time (UTC)", title: "Timestamp of the reading" },
  { label: "Checkpoint", title: "Station where the reading was taken" },
  { label: "Air °C", title: "BME280 air temperature" },
  { label: "Humidity %", title: "BME280 relative humidity" },
  { label: "Pressure hPa", title: "BME280 atmospheric pressure" },
  { label: "Surface °C", title: "MLX90614 surface temperature" },
  { label: "Gas ADC", title: "MQ-2 raw smoke / gas reading (0–1023)" },
  { label: "Flame", title: "IR flame sensor" },
  { label: "Vibration RMS", title: "MPU6050 vibration level" },
  { label: "Battery V", title: "Battery voltage divider" },
  { label: "Severity", title: "Overall reading severity" },
];

const NUMERIC_CELL =
  "whitespace-nowrap px-3 py-2.5 font-mono text-[11px] tabular-nums text-zinc-300";

export function HistoryTable({
  readings,
  filter,
  onClearFilter,
}: {
  readings: Reading[];
  filter: HeatmapSelection | null;
  onClearFilter: () => void;
}) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(readings.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const start = safePage * PAGE_SIZE;
  const rows = readings.slice(start, start + PAGE_SIZE);

  return (
    <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-medium text-ink">Reading history</h2>
          <p className="mt-0.5 text-[11px] text-faint">
            Newest first · {readings.length} {readings.length === 1 ? "reading" : "readings"}
            {filter ? " matching the heatmap filter" : " in the selected range"}
          </p>
        </div>
        {filter ? (
          <button
            type="button"
            onClick={onClearFilter}
            title="Clear heatmap filter"
            className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          >
            <Filter className="size-3 text-faint" aria-hidden="true" />
            {checkpointName(filter.checkpoint)} · {formatHour(filter.hour)} UTC
            <X className="size-3 text-faint" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {readings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line">
          <EmptyState
            icon={History}
            title="No readings match the current filter"
            description="Try a wider time range or clear the heatmap cell selection."
          />
          {filter ? (
            <div className="pb-6 text-center">
              <button
                type="button"
                onClick={onClearFilter}
                className="rounded-md border border-line bg-panel-raised px-3 py-1.5 text-[11px] text-muted transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                Clear filter
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[1040px] text-left text-xs">
              <thead className="bg-panel-raised font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                <tr>
                  {HEADERS.map((header) => (
                    <th
                      key={header.label}
                      scope="col"
                      title={header.title}
                      className="whitespace-nowrap px-3 py-2.5 font-medium"
                    >
                      {header.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((reading) => (
                  <tr
                    key={reading.id}
                    className="transition-colors hover:bg-white/[0.025]"
                  >
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] tabular-nums text-faint">
                      {formatDateTime(reading.timestamp)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className="text-muted">
                        {checkpointName(reading.checkpoint)}
                      </span>
                      <span className="ml-1.5 font-mono text-[10px] text-faint">
                        CP{reading.checkpoint}
                      </span>
                    </td>
                    <td className={NUMERIC_CELL}>
                      {formatNumber(reading.airTemperatureC, 1)}
                    </td>
                    <td className={NUMERIC_CELL}>
                      {formatNumber(reading.humidityPct, 0)}
                    </td>
                    <td className={NUMERIC_CELL}>
                      {formatNumber(reading.pressureHPa, 0)}
                    </td>
                    <td className={NUMERIC_CELL}>
                      {formatNumber(reading.surfaceTemperatureC, 1)}
                    </td>
                    <td className={NUMERIC_CELL}>
                      {formatNumber(reading.gasAdc, 0)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      {reading.flame ? (
                        <span className="inline-flex items-center gap-1 rounded border border-red-500/25 bg-red-500/10 px-1.5 py-0.5 text-[10px] font-medium text-red-300">
                          <Flame className="size-3" aria-hidden="true" />
                          YES
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] text-faint">NO</span>
                      )}
                    </td>
                    <td className={NUMERIC_CELL}>
                      {formatNumber(reading.vibrationRms, 2)}
                    </td>
                    <td className={NUMERIC_CELL}>
                      {formatNumber(reading.batteryV, 2)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <SeverityPill severity={reading.severity} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-faint">
            <span className="font-mono tabular-nums">
              Showing {start + 1}–{Math.min(start + PAGE_SIZE, readings.length)} of{" "}
              {readings.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage(Math.max(0, safePage - 1))}
                disabled={safePage === 0}
                className="inline-flex items-center gap-1 rounded-md border border-line bg-panel-raised px-2.5 py-1.5 text-[11px] text-muted transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="size-3.5" aria-hidden="true" />
                Prev
              </button>
              <span className="font-mono tabular-nums text-faint">
                {safePage + 1} / {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
                disabled={safePage >= pageCount - 1}
                className="inline-flex items-center gap-1 rounded-md border border-line bg-panel-raised px-2.5 py-1.5 text-[11px] text-muted transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:cursor-not-allowed disabled:opacity-35"
              >
                Next
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
