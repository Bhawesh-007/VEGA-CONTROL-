"use client";

import { useCallback, useState } from "react";
import {
  Activity,
  BatteryMedium,
  Droplets,
  FlameKindling,
  Gauge,
  Thermometer,
  ThermometerSun,
  Wind,
} from "lucide-react";
import { SeverityBanner } from "@/components/common/SeverityBanner";
import { ActiveAlertsPanel } from "@/components/dashboard/ActiveAlertsPanel";
import { CheckpointTrack } from "@/components/dashboard/CheckpointTrack";
import { EventLogTable } from "@/components/dashboard/EventLogTable";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import type { KpiCardProps, KpiDelta } from "@/components/dashboard/KpiCard";
import { MiniTrends } from "@/components/dashboard/MiniTrends";
import { RawPacketViewer } from "@/components/dashboard/RawPacketViewer";
import { RobotStatusPill } from "@/components/dashboard/RobotStatusPill";
import { batteryPercent, formatTimeUTC } from "@/lib/format";
import { getCheckpointName } from "@/lib/mock/checkpoints";
import { events } from "@/lib/mock/events";
import {
  latestReading,
  readingsAtCheckpoint,
  toRawPacket,
} from "@/lib/mock/readings";
import type { KpiField } from "@/lib/mock/types";
import {
  flameSeverity,
  gasSeverity,
  getActiveAlerts,
  surfaceTempSeverity,
  vibrationSeverity,
} from "@/lib/severity";

type NumericField =
  | "airTemperatureC"
  | "humidityPct"
  | "pressureHPa"
  | "surfaceTemperatureC"
  | "gasAdc"
  | "vibrationRms"
  | "batteryV";

const current = latestReading;
const currentCheckpointName = getCheckpointName(current.checkpoint);
const checkpointHistory = readingsAtCheckpoint(current.checkpoint, 12);
const previous =
  checkpointHistory.length > 1
    ? checkpointHistory[checkpointHistory.length - 2]
    : null;
const alerts = getActiveAlerts(current);

const bannerMessage =
  current.severity === "NORMAL"
    ? `All sensors are within normal range at ${currentCheckpointName} (CP ${current.checkpoint}).`
    : `${currentCheckpointName} (CP ${current.checkpoint}) — ${alerts
        .map((alert) => alert.message)
        .join(" · ")}`;

function sparkSeries(field: NumericField): number[] {
  return checkpointHistory.map((reading) => reading[field]);
}

function makeDelta(
  field: NumericField,
  digits: number,
  unit: string,
): KpiDelta | null {
  if (!previous) return null;
  const diff = Number((current[field] - previous[field]).toFixed(digits));
  if (diff === 0) {
    return { value: 0, formatted: "No change vs last visit" };
  }
  const sign = diff > 0 ? "+" : "";
  return {
    value: diff,
    formatted: `${sign}${diff.toFixed(digits)} ${unit} vs last visit`,
  };
}

export default function DashboardPage() {
  const [highlighted, setHighlighted] = useState<KpiField | null>(null);

  const handleAlertSelect = useCallback((field: KpiField) => {
    setHighlighted(field);
    document
      .getElementById(`kpi-${field}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      setHighlighted((curr) => (curr === field ? null : curr));
    }, 2600);
  }, []);

  const cards: KpiCardProps[] = [
    {
      id: "airTemperatureC",
      label: "Air temperature",
      sensor: "BME280",
      value: current.airTemperatureC.toFixed(1),
      unit: "°C",
      icon: Thermometer,
      spark: sparkSeries("airTemperatureC"),
      severity: "NORMAL",
      delta: makeDelta("airTemperatureC", 1, "°C"),
    },
    {
      id: "humidityPct",
      label: "Humidity",
      sensor: "BME280",
      value: `${Math.round(current.humidityPct)}`,
      unit: "%",
      icon: Droplets,
      spark: sparkSeries("humidityPct"),
      severity: "NORMAL",
      delta: makeDelta("humidityPct", 0, "%"),
    },
    {
      id: "pressureHPa",
      label: "Pressure",
      sensor: "BME280",
      value: `${Math.round(current.pressureHPa)}`,
      unit: "hPa",
      icon: Gauge,
      spark: sparkSeries("pressureHPa"),
      severity: "NORMAL",
      delta: makeDelta("pressureHPa", 0, "hPa"),
    },
    {
      id: "surfaceTemperatureC",
      label: "Surface temperature",
      sensor: "MLX90614",
      value: current.surfaceTemperatureC.toFixed(1),
      unit: "°C",
      icon: ThermometerSun,
      spark: sparkSeries("surfaceTemperatureC"),
      severity: surfaceTempSeverity(current.surfaceTemperatureC),
      delta: makeDelta("surfaceTemperatureC", 1, "°C"),
    },
    {
      id: "gasAdc",
      label: "Gas / smoke",
      sensor: "MQ-2",
      value: `${Math.round(current.gasAdc)}`,
      unit: "ADC",
      icon: Wind,
      spark: sparkSeries("gasAdc"),
      severity: gasSeverity(current.gasAdc),
      delta: makeDelta("gasAdc", 0, "ADC"),
    },
    {
      id: "flame",
      label: "Flame",
      sensor: "IR flame sensor",
      value: current.flame ? "YES" : "NO",
      icon: FlameKindling,
      spark: checkpointHistory.map((reading) => (reading.flame ? 1 : 0)),
      severity: flameSeverity(current.flame),
      delta: null,
      criticalValue: current.flame,
    },
    {
      id: "vibrationRms",
      label: "Vibration",
      sensor: "MPU6050",
      value: current.vibrationRms.toFixed(2),
      unit: "RMS",
      icon: Activity,
      spark: sparkSeries("vibrationRms"),
      severity: vibrationSeverity(current.vibrationRms),
      delta: makeDelta("vibrationRms", 2, "RMS"),
    },
    {
      id: "batteryV",
      label: "Battery",
      sensor: "Battery voltage divider",
      value: current.batteryV.toFixed(1),
      unit: "V",
      icon: BatteryMedium,
      spark: sparkSeries("batteryV"),
      severity: "NORMAL",
      delta: makeDelta("batteryV", 2, "V"),
      batteryPct: batteryPercent(current.batteryV),
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
            Live inspection
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-ink">
            Dashboard
          </h1>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted">
            Latest checkpoint reading across all sensors, alerts and navigation
            state.
          </p>
        </div>
        <RobotStatusPill
          robotId={current.robotId}
          checkpoint={current.checkpoint}
          batteryV={current.batteryV}
        />
      </div>

      <SeverityBanner
        severity={current.severity}
        message={bannerMessage}
        meta={`Last reading ${formatTimeUTC(current.timestamp)} UTC`}
      />

      <KpiGrid cards={cards} highlightedId={highlighted} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <CheckpointTrack
            currentCheckpoint={current.checkpoint}
            severity={current.severity}
          />
        </div>
        <div className="xl:col-span-5">
          <ActiveAlertsPanel alerts={alerts} onSelect={handleAlertSelect} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <MiniTrends history={checkpointHistory} />
        </div>
        <div className="xl:col-span-5">
          <EventLogTable events={events} />
        </div>
      </div>

      <RawPacketViewer packet={toRawPacket(current)} />
    </div>
  );
}
