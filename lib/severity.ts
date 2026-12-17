import type { ActiveAlert, Reading, Severity } from "./mock/types";

/**
 * Thresholds from docs/PHASE_PLAN.md §3 (severity fallback rules).
 * Used for per-card severity and alert derivation on the dashboard.
 */
export const THRESHOLDS = {
  surfaceTemp: { warning: 70, critical: 85, high: 78 },
  gasAdc: { warning: 450, critical: 650, high: 600 },
  vibrationRms: { warning: 3 },
} as const;

type SeveritySlice = Pick<
  Reading,
  "flame" | "surfaceTemperatureC" | "gasAdc" | "vibrationRms"
>;

export function deriveSeverity(r: SeveritySlice): Severity {
  if (r.flame) return "CRITICAL";
  if (
    r.gasAdc >= THRESHOLDS.gasAdc.critical ||
    r.surfaceTemperatureC >= THRESHOLDS.surfaceTemp.critical
  ) {
    return "CRITICAL";
  }

  const surfaceHigh = r.surfaceTemperatureC >= THRESHOLDS.surfaceTemp.high;
  const gasHigh = r.gasAdc >= THRESHOLDS.gasAdc.high;
  const vibrationHigh = r.vibrationRms >= THRESHOLDS.vibrationRms.warning;

  if ((surfaceHigh && gasHigh) || (vibrationHigh && surfaceHigh)) {
    return "CRITICAL";
  }

  if (
    r.gasAdc >= THRESHOLDS.gasAdc.warning ||
    r.surfaceTemperatureC >= THRESHOLDS.surfaceTemp.warning ||
    vibrationHigh
  ) {
    return "WARNING";
  }

  return "NORMAL";
}

export function flameSeverity(flame: boolean): Severity {
  return flame ? "CRITICAL" : "NORMAL";
}

export function surfaceTempSeverity(value: number): Severity {
  if (value >= THRESHOLDS.surfaceTemp.critical) return "CRITICAL";
  if (value >= THRESHOLDS.surfaceTemp.warning) return "WARNING";
  return "NORMAL";
}

export function gasSeverity(value: number): Severity {
  if (value >= THRESHOLDS.gasAdc.critical) return "CRITICAL";
  if (value >= THRESHOLDS.gasAdc.warning) return "WARNING";
  return "NORMAL";
}

export function vibrationSeverity(value: number): Severity {
  return value >= THRESHOLDS.vibrationRms.warning ? "WARNING" : "NORMAL";
}

export function getActiveAlerts(r: Reading): ActiveAlert[] {
  const alerts: ActiveAlert[] = [];

  if (r.flame) {
    alerts.push({
      id: "flame",
      field: "flame",
      sensor: "IR flame sensor",
      severity: "CRITICAL",
      message: "Flame detected — stop and inspect immediately.",
    });
  }

  if (r.surfaceTemperatureC >= THRESHOLDS.surfaceTemp.critical) {
    alerts.push({
      id: "surfaceTemperatureC",
      field: "surfaceTemperatureC",
      sensor: "MLX90614",
      severity: "CRITICAL",
      message: `Surface temperature ${r.surfaceTemperatureC.toFixed(1)} °C exceeds critical limit (${THRESHOLDS.surfaceTemp.critical} °C).`,
    });
  } else if (r.surfaceTemperatureC >= THRESHOLDS.surfaceTemp.warning) {
    alerts.push({
      id: "surfaceTemperatureC",
      field: "surfaceTemperatureC",
      sensor: "MLX90614",
      severity: "WARNING",
      message: `Surface temperature ${r.surfaceTemperatureC.toFixed(1)} °C is above warning limit (${THRESHOLDS.surfaceTemp.warning} °C).`,
    });
  }

  if (r.gasAdc >= THRESHOLDS.gasAdc.critical) {
    alerts.push({
      id: "gasAdc",
      field: "gasAdc",
      sensor: "MQ-2",
      severity: "CRITICAL",
      message: `Gas level ${r.gasAdc} ADC exceeds critical limit (${THRESHOLDS.gasAdc.critical} ADC).`,
    });
  } else if (r.gasAdc >= THRESHOLDS.gasAdc.warning) {
    alerts.push({
      id: "gasAdc",
      field: "gasAdc",
      sensor: "MQ-2",
      severity: "WARNING",
      message: `Gas level ${r.gasAdc} ADC is above warning limit (${THRESHOLDS.gasAdc.warning} ADC).`,
    });
  }

  if (r.vibrationRms >= THRESHOLDS.vibrationRms.warning) {
    alerts.push({
      id: "vibrationRms",
      field: "vibrationRms",
      sensor: "MPU6050",
      severity: "WARNING",
      message: `Vibration RMS ${r.vibrationRms.toFixed(2)} is above warning limit (${THRESHOLDS.vibrationRms.warning}).`,
    });
  }

  return alerts;
}

export function summarizeReading(r: Reading): string {
  const parts: string[] = [];

  if (r.flame) parts.push("Flame detected");

  if (r.surfaceTemperatureC >= THRESHOLDS.surfaceTemp.critical) {
    parts.push("Surface temp critical");
  } else if (r.surfaceTemperatureC >= THRESHOLDS.surfaceTemp.warning) {
    parts.push("Surface temp ↑");
  }

  if (r.gasAdc >= THRESHOLDS.gasAdc.critical) {
    parts.push("Gas critical");
  } else if (r.gasAdc >= THRESHOLDS.gasAdc.warning) {
    parts.push("Gas ↑");
  }

  if (r.vibrationRms >= THRESHOLDS.vibrationRms.warning) {
    parts.push("Vibration ↑");
  }

  if (parts.length === 0) return "All readings normal";
  return parts.join(" + ");
}
