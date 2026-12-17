import { CHECKPOINTS, checkpointName } from "@/lib/mock/checkpoints";
import { MOCK_NOW } from "@/lib/mock/readings";
import type { CheckpointId, Reading, Severity } from "@/lib/mock/types";

export type MetricKey =
  | "airTemperatureC"
  | "humidityPct"
  | "pressureHPa"
  | "surfaceTemperatureC"
  | "gasAdc"
  | "vibrationRms"
  | "batteryV";

export interface MetricDefinition {
  key: MetricKey;
  label: string;
  shortLabel: string;
  unit: string;
  sensor: string;
  decimals: number;
  /** WARNING reference line; null when the metric has no defined limit. */
  warn: number | null;
  /** CRITICAL reference line; null when the metric has no defined limit. */
  crit: number | null;
  /** True for battery, where lower readings are the concerning ones. */
  lowerIsWorse?: boolean;
}

/**
 * Metrics available in the analytics charts. Thresholds come from the
 * severity fallback rules in docs/PHASE_PLAN.md §3 where they exist.
 */
export const METRICS: MetricDefinition[] = [
  {
    key: "airTemperatureC",
    label: "Air temperature",
    shortLabel: "Air temp",
    unit: "°C",
    sensor: "BME280",
    decimals: 1,
    warn: null,
    crit: null,
  },
  {
    key: "humidityPct",
    label: "Humidity",
    shortLabel: "Humidity",
    unit: "%",
    sensor: "BME280",
    decimals: 0,
    warn: null,
    crit: null,
  },
  {
    key: "pressureHPa",
    label: "Pressure",
    shortLabel: "Pressure",
    unit: "hPa",
    sensor: "BME280",
    decimals: 0,
    warn: null,
    crit: null,
  },
  {
    key: "surfaceTemperatureC",
    label: "Surface temperature",
    shortLabel: "Surface temp",
    unit: "°C",
    sensor: "MLX90614",
    decimals: 1,
    warn: 70,
    crit: 85,
  },
  {
    key: "gasAdc",
    label: "Gas / smoke",
    shortLabel: "Gas",
    unit: "ADC",
    sensor: "MQ-2",
    decimals: 0,
    warn: 450,
    crit: 650,
  },
  {
    key: "vibrationRms",
    label: "Vibration",
    shortLabel: "Vibration",
    unit: "RMS",
    sensor: "MPU6050",
    decimals: 2,
    warn: 3,
    crit: null,
  },
  {
    key: "batteryV",
    label: "Battery",
    shortLabel: "Battery",
    unit: "V",
    sensor: "Voltage divider",
    decimals: 2,
    warn: 11.2,
    crit: 10.8,
    lowerIsWorse: true,
  },
];

export const METRIC_BY_KEY = Object.fromEntries(
  METRICS.map((metric) => [metric.key, metric]),
) as Record<MetricKey, MetricDefinition>;

export const RANGES = [
  { key: "24h", label: "24h", ms: 24 * 60 * 60 * 1000 },
  { key: "7d", label: "7d", ms: 7 * 24 * 60 * 60 * 1000 },
  { key: "30d", label: "30d", ms: 30 * 24 * 60 * 60 * 1000 },
  { key: "all", label: "All", ms: Number.POSITIVE_INFINITY },
] as const;

export type RangeKey = (typeof RANGES)[number]["key"];

const DEFAULT_RANGE = RANGES[1];

export function rangeLabel(range: RangeKey): string {
  return RANGES.find((option) => option.key === range)?.label ?? range;
}

/** Readings inside the selected time window, relative to MOCK_NOW. */
export function filterByRange(readings: Reading[], range: RangeKey): Reading[] {
  const definition = RANGES.find((option) => option.key === range) ?? DEFAULT_RANGE;
  if (!Number.isFinite(definition.ms)) return readings;
  const cutoff = MOCK_NOW - definition.ms;
  return readings.filter((reading) => reading.timestamp >= cutoff);
}

export const SEVERITY_ORDER: Severity[] = ["NORMAL", "WARNING", "CRITICAL"];

export const SEVERITY_COLORS: Record<Severity, string> = {
  NORMAL: "#34d399",
  WARNING: "#fbbf24",
  CRITICAL: "#f87171",
};

export function severityCounts(readings: Reading[]): Record<Severity, number> {
  const counts: Record<Severity, number> = { NORMAL: 0, WARNING: 0, CRITICAL: 0 };
  for (const reading of readings) {
    counts[reading.severity] += 1;
  }
  return counts;
}

export function averageOf(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export interface CheckpointAverage {
  checkpoint: CheckpointId;
  name: string;
  shortName: string;
  value: number | null;
}

/** Mean of the selected metric for each checkpoint. */
export function averageByCheckpoint(
  readings: Reading[],
  metric: MetricKey,
): CheckpointAverage[] {
  return CHECKPOINTS.map((checkpoint) => {
    const values = readings
      .filter((reading) => reading.checkpoint === checkpoint.id)
      .map((reading) => reading[metric]);
    return {
      checkpoint: checkpoint.id,
      name: checkpoint.name,
      shortName: checkpoint.shortName,
      value: averageOf(values),
    };
  });
}

export interface HeatmapCell {
  value: number | null;
  count: number;
}

/**
 * Average of the selected metric per checkpoint (rows, in station order) ×
 * UTC hour of day (columns 0–23).
 */
export function buildHeatmap(readings: Reading[], metric: MetricKey): HeatmapCell[][] {
  const buckets = CHECKPOINTS.map(() =>
    Array.from({ length: 24 }, () => ({ sum: 0, count: 0 })),
  );

  for (const reading of readings) {
    const row = CHECKPOINTS.findIndex((checkpoint) => checkpoint.id === reading.checkpoint);
    if (row < 0) continue;
    const hour = new Date(reading.timestamp).getUTCHours();
    const bucket = buckets[row][hour];
    bucket.sum += reading[metric];
    bucket.count += 1;
  }

  return buckets.map((row) =>
    row.map((bucket) => ({
      value: bucket.count > 0 ? bucket.sum / bucket.count : null,
      count: bucket.count,
    })),
  );
}

/** Short human summary of the fields that make a reading abnormal. */
export function describeAnomaly(reading: Reading): string {
  const parts: string[] = [];
  if (reading.flame) parts.push("Flame detected");
  if (reading.surfaceTemperatureC >= 70) {
    parts.push(`Surface ${reading.surfaceTemperatureC.toFixed(1)} °C`);
  }
  if (reading.gasAdc >= 450) parts.push(`Gas ${reading.gasAdc} ADC`);
  if (reading.vibrationRms >= 3) {
    parts.push(`Vibration ${reading.vibrationRms.toFixed(2)} RMS`);
  }
  return parts.length > 0 ? parts.join(" · ") : "Elevated combined readings";
}

const CSV_COLUMNS: Array<{ header: string; value: (reading: Reading) => string | number }> = [
  { header: "timestamp", value: (reading) => new Date(reading.timestamp).toISOString() },
  { header: "checkpoint", value: (reading) => reading.checkpoint },
  { header: "checkpointName", value: (reading) => checkpointName(reading.checkpoint) },
  { header: "severity", value: (reading) => reading.severity },
  { header: "airTemperatureC", value: (reading) => reading.airTemperatureC },
  { header: "humidityPct", value: (reading) => reading.humidityPct },
  { header: "pressureHPa", value: (reading) => reading.pressureHPa },
  { header: "surfaceTemperatureC", value: (reading) => reading.surfaceTemperatureC },
  { header: "gasAdc", value: (reading) => reading.gasAdc },
  { header: "flame", value: (reading) => (reading.flame ? "YES" : "NO") },
  { header: "vibrationRms", value: (reading) => reading.vibrationRms },
  { header: "batteryV", value: (reading) => reading.batteryV },
];

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Serialise readings to CSV using the canonical packet field names. */
export function readingsToCsv(readings: Reading[]): string {
  const header = CSV_COLUMNS.map((column) => column.header).join(",");
  const rows = readings.map((reading) =>
    CSV_COLUMNS.map((column) => csvCell(column.value(reading))).join(","),
  );
  return [header, ...rows].join("\n");
}
