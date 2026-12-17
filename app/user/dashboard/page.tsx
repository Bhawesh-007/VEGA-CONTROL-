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
const checkpointName = getCheckpointName(current.checkpoint);
const checkpointHistory = readingsAtCheckpoint(current.checkpoint, 12);
const previous =
  checkpointHistory.length > 1
    ? checkpointHistory[checkpointHistory.length - 2]
    : null;
const alerts = getActiveAlerts(current);

const bannerMessage =
  current.severity === "NORMAL"
    ? `All sensors are within normal range at ${checkpointName} (CP ${current.checkpoint}).`
    : `${checkpointName} (CP ${current.checkpoint}) — ${alerts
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
      label: "Air Temperature",
      sensor: "BME280",
      value: current.airTemperatureC.toFixed(1),
      unit: "°C",
      icon: Thermometer,
      iconClass: "bg-cyan-500/10 text-cyan-400",
      spark: sparkSeries("airTemperatureC"),
      sparkColor: "#22d3ee",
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
      iconClass: "bg-sky-500/10 text-sky-400",
      spark: sparkSeries("humidityPct"),
      sparkColor: "#38bdf8",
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
      iconClass: "bg-violet-500/10 text-violet-400",
      spark: sparkSeries("pressureHPa"),
      sparkColor: "#a78bfa",
      severity: "NORMAL",
      delta: makeDelta("pressureHPa", 0, "hPa"),
    },
    {
      id: "surfaceTemperatureC",
      label: "Surface Temperature",
      sensor: "MLX90614",
      value: current.surfaceTemperatureC.toFixed(1),
      unit: "°C",
      icon: ThermometerSun,
      iconClass: "bg-orange-500/10 text-orange-400",
      spark: sparkSeries("surfaceTemperatureC"),
      sparkColor: "#fb923c",
      severity: surfaceTempSeverity(current.surfaceTemperatureC),
      delta: makeDelta("surfaceTemperatureC", 1, "°C"),
    },
    {
      id: "gasAdc",
      label: "Gas / Smoke",
      sensor: "MQ-2",
      value: `${Math.round(current.gasAdc)}`,
      unit: "ADC",
      icon: Wind,
      iconClass: "bg-amber-500/10 text-amber-400",
      spark: sparkSeries("gasAdc"),
      sparkColor: "#fbbf24",
      severity: gasSeverity(current.gasAdc),
      delta: makeDelta("gasAdc", 0, "ADC"),
    },
    {
      id: "flame",
      label: "Flame",
      sensor: "IR flame sensor",
      value: current.flame ? "YES" : "NO",
      icon: FlameKindling,
      iconClass: "bg-red-500/10 text-red-400",
      spark: checkpointHistory.map((reading) => (reading.flame ? 1 : 0)),
      sparkColor: "#f87171",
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
      iconClass: "bg-purple-500/10 text-purple-400",
      spark: sparkSeries("vibrationRms"),
      sparkColor: "#c084fc",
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
      iconClass: "bg-emerald-500/10 text-emerald-400",
      spark: sparkSeries("batteryV"),
      sparkColor: "#34d399",
      severity: "NORMAL",
      delta: makeDelta("batteryV", 2, "V"),
      batteryPct: batteryPercent(current.batteryV),
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      <SeverityBanner
        severity={current.severity}
        message={bannerMessage}
        meta={`Last reading ${formatTimeUTC(current.timestamp)} UTC`}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <RobotStatusPill
          robotId={current.robotId}
          checkpoint={current.checkpoint}
          batteryV={current.batteryV}
        />
        <p className="text-[11px] text-slate-500">
          Latest reading from <span className="text-slate-400">Mock data</span>
        </p>
      </div>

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
