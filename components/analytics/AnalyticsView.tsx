"use client";

import { useMemo, useState } from "react";
import {
  filterByRange,
  rangeLabel,
  type MetricKey,
  type RangeKey,
} from "@/lib/analytics";
import { MOCK_READINGS } from "@/lib/mock/readings";
import { AnomalyTimeline } from "./AnomalyTimeline";
import { CheckpointComparisonBar } from "./CheckpointComparisonBar";
import {
  CheckpointHeatmap,
  type HeatmapSelection,
} from "./CheckpointHeatmap";
import { ExportCsvButton } from "./ExportCsvButton";
import { HistoryTable } from "./HistoryTable";
import { MetricChart } from "./MetricChart";
import { RangeSelector } from "./RangeSelector";
import { SeverityDonut } from "./SeverityDonut";
import { StatsSummaryRow } from "./StatsSummaryRow";

export function AnalyticsView() {
  const [range, setRange] = useState<RangeKey>("7d");
  const [metric, setMetric] = useState<MetricKey>("surfaceTemperatureC");
  const [heatmapCell, setHeatmapCell] = useState<HeatmapSelection | null>(null);

  // MOCK_READINGS is already chronological, so the chart data needs no resorting.
  const rangeReadings = useMemo(() => filterByRange(MOCK_READINGS, range), [range]);

  const tableReadings = useMemo(() => {
    const newestFirst = [...rangeReadings].sort((a, b) => b.timestamp - a.timestamp);
    if (!heatmapCell) return newestFirst;
    return newestFirst.filter(
      (reading) =>
        reading.checkpoint === heatmapCell.checkpoint &&
        new Date(reading.timestamp).getUTCHours() === heatmapCell.hour,
    );
  }, [rangeReadings, heatmapCell]);

  const handleRangeChange = (nextRange: RangeKey) => {
    setRange(nextRange);
    setHeatmapCell(null);
  };

  const exportLabel = heatmapCell
    ? `${rangeLabel(range)}-filtered`
    : rangeLabel(range);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
            Historic analysis
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">
            Analytics
          </h1>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted">
            Seven days of mock patrol readings across all six checkpoints. Every
            chart below follows the selected time range.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RangeSelector value={range} onChange={handleRangeChange} />
          <ExportCsvButton readings={tableReadings} label={exportLabel} />
        </div>
      </div>

      <StatsSummaryRow readings={rangeReadings} />

      <MetricChart
        readings={rangeReadings}
        metricKey={metric}
        onMetricChange={setMetric}
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SeverityDonut readings={rangeReadings} />
        <CheckpointComparisonBar readings={rangeReadings} metricKey={metric} />
      </div>

      <CheckpointHeatmap
        readings={rangeReadings}
        selectedCell={heatmapCell}
        onSelectCell={setHeatmapCell}
      />

      <AnomalyTimeline readings={rangeReadings} />

      <HistoryTable
        key={heatmapCell ? `${range}-${heatmapCell.checkpoint}-${heatmapCell.hour}` : range}
        readings={tableReadings}
        filter={heatmapCell}
        onClearFilter={() => setHeatmapCell(null)}
      />

      <p className="pb-2 text-center font-mono text-[10px] tracking-wide text-faint">
        VEGA-Patrol analytics · deterministic mock dataset anchored at 17 Dec 2026,
        09:00 UTC · no hardware connected
      </p>
    </div>
  );
}
