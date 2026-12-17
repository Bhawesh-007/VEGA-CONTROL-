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
    <section className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-slate-200">
            Reading history
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Newest first · {readings.length} {readings.length === 1 ? "reading" : "readings"}
            {filter ? " matching the heatmap filter" : " in the selected range"}
          </p>
        </div>
        {filter ? (
          <button
            type="button"
            onClick={onClearFilter}
            title="Clear heatmap filter"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-500/15"
          >
            <Filter className="size-3" />
            {checkpointName(filter.checkpoint)} · {formatHour(filter.hour)} UTC
            <X className="size-3 text-cyan-400/70" />
          </button>
        ) : null}
      </div>

      {readings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800">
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
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:text-slate-100"
              >
                Clear filter
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full min-w-[1040px] text-left text-xs">
              <thead className="bg-slate-900/80 text-[10px] uppercase tracking-wider text-slate-500">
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
              <tbody>
                {rows.map((reading) => (
                  <tr
                    key={reading.id}
                    className="border-t border-slate-800/70 transition-colors hover:bg-slate-800/30"
                  >
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-slate-300">
                      {formatDateTime(reading.timestamp)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className="text-slate-200">
                        {checkpointName(reading.checkpoint)}
                      </span>
                      <span className="ml-1.5 font-mono text-[10px] text-slate-600">
                        CP{reading.checkpoint}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-slate-300">
                      {formatNumber(reading.airTemperatureC, 1)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-slate-300">
                      {formatNumber(reading.humidityPct, 0)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-slate-300">
                      {formatNumber(reading.pressureHPa, 0)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-slate-300">
                      {formatNumber(reading.surfaceTemperatureC, 1)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-slate-300">
                      {formatNumber(reading.gasAdc, 0)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      {reading.flame ? (
                        <span className="inline-flex items-center gap-1 rounded bg-red-500/10 px-1.5 py-0.5 font-semibold text-red-400 ring-1 ring-inset ring-red-500/30">
                          <Flame className="size-3" />
                          YES
                        </span>
                      ) : (
                        <span className="font-mono text-slate-600">NO</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-slate-300">
                      {formatNumber(reading.vibrationRms, 2)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-slate-300">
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

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-mono tabular-nums">
              Showing {start + 1}–{Math.min(start + PAGE_SIZE, readings.length)} of{" "}
              {readings.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage(Math.max(0, safePage - 1))}
                disabled={safePage === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-700 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" />
                Prev
              </button>
              <span className="font-mono tabular-nums text-slate-400">
                {safePage + 1} / {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage(Math.min(pageCount - 1, safePage + 1))}
                disabled={safePage >= pageCount - 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-700 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
