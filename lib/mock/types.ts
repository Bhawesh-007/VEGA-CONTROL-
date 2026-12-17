export type Severity = "NORMAL" | "WARNING" | "CRITICAL";

export type CheckpointId = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * One normalised sensor reading. Field names follow the assumed JSON shape in
 * docs/PHASE_PLAN.md so the mock layer can later be swapped for real packets.
 */
export interface Reading {
  id: string;
  robotId: string;
  checkpoint: CheckpointId;
  severity: Severity;
  /** Epoch milliseconds (UTC). */
  timestamp: number;
  airTemperatureC: number;
  humidityPct: number;
  pressureHPa: number;
  surfaceTemperatureC: number;
  gasAdc: number;
  flame: boolean;
  vibrationRms: number;
  batteryV: number;
}

export interface Checkpoint {
  id: CheckpointId;
  name: string;
  shortName: string;
}

/** Reading serialised in the assumed raw JSON packet shape. */
export interface RawPacket {
  robotId: string;
  checkpoint: CheckpointId;
  severity: Severity;
  airTemperatureC: number;
  humidityPct: number;
  pressureHPa: number;
  surfaceTemperatureC: number;
  gasAdc: number;
  flame: boolean;
  vibrationRms: number;
  batteryV: number;
  timestamp: string;
}

/** KPI card identifier; matches the canonical JSON field it displays. */
export type KpiField =
  | "airTemperatureC"
  | "humidityPct"
  | "pressureHPa"
  | "surfaceTemperatureC"
  | "gasAdc"
  | "flame"
  | "vibrationRms"
  | "batteryV";

/** A live WARNING / CRITICAL issue on the current reading. */
export interface ActiveAlert {
  id: string;
  field: KpiField;
  sensor: string;
  severity: Exclude<Severity, "NORMAL">;
  message: string;
}

/** A row in the event log, derived from an abnormal reading. */
export interface EventEntry {
  id: string;
  timestamp: number;
  checkpoint: CheckpointId;
  severity: Severity;
  summary: string;
}
