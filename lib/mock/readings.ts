import type { CheckpointId, RawPacket, Reading, Severity } from "./types";

/**
 * Fixed "now" for the mock dataset so server and client render identical data.
 * 7 days of patrol history end just before this instant (17 Dec 2026, 09:00 UTC).
 */
export const MOCK_NOW = Date.UTC(2026, 11, 17, 9, 0, 0);

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const CYCLE_MS = 2 * HOUR; // one full 6-checkpoint patrol every 2 hours
const CYCLES = 84; // 7 days × 12 patrols/day
const DWELL_MS = 10 * MINUTE;
const HISTORY_START = MOCK_NOW - CYCLES * CYCLE_MS;
const ROBOT_ID = "VEGA_PATROL_1";

const CHECKPOINT_ORDER: CheckpointId[] = [1, 2, 3, 4, 5, 6];

interface Baseline {
  air: number;
  humidity: number;
  pressure: number;
  surface: number;
  gas: number;
  vibration: number;
}

/** Per-checkpoint environmental baselines (cold store cold, motor bay hot…). */
const BASELINES: Record<CheckpointId, Baseline> = {
  1: { air: 4.0, humidity: 62, pressure: 1009, surface: 2.5, gas: 190, vibration: 0.35 },
  2: { air: 24.5, humidity: 46, pressure: 1008, surface: 26, gas: 210, vibration: 0.55 },
  3: { air: 27.5, humidity: 41, pressure: 1007, surface: 36, gas: 240, vibration: 0.7 },
  4: { air: 33.0, humidity: 39, pressure: 1006, surface: 58, gas: 260, vibration: 1.9 },
  5: { air: 26.0, humidity: 44, pressure: 1008, surface: 27, gas: 300, vibration: 0.6 },
  6: { air: 25.0, humidity: 45, pressure: 1008, surface: 28, gas: 220, vibration: 1.0 },
};

interface Anomaly {
  surface?: number;
  gas?: number;
  vibration?: number;
  flame?: boolean;
}

/**
 * Deterministic anomaly injections — one notable event at 19:00 UTC on each
 * of the seven patrol days. Additive deltas unless noted.
 */
const ANOMALIES: Record<number, Partial<Record<CheckpointId, Anomaly>>> = {
  5: { 4: { surface: 22 } }, // Motor Bay hot spot → WARNING
  17: { 5: { gas: 280 } }, // Chemical Store gas leak → WARNING
  29: { 4: { surface: 40, vibration: 2.2 } }, // Motor Bay overheating + vibration → CRITICAL
  41: { 5: { gas: 450 } }, // Chemical Store heavy gas → CRITICAL
  47: { 3: { surface: 55 } }, // Electrical Room panel overheat → CRITICAL
  53: { 6: { flame: true, gas: 120, surface: 10 } }, // Packaging fire → CRITICAL
  59: { 5: { gas: 180 } }, // Chemical Store elevated gas → WARNING
  65: { 3: { surface: 40 } }, // Electrical Room warm panel → WARNING
  71: { 4: { vibration: 1.6 } }, // Motor Bay vibration → WARNING
  77: { 2: { surface: 50 } }, // Warehouse hot spot → WARNING
};

/** Small deterministic PRNG so the dataset is identical on server and client. */
function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fallback severity rules from docs/PHASE_PLAN.md §3. */
function deriveSeverity(
  reading: Pick<Reading, "flame" | "gasAdc" | "surfaceTemperatureC" | "vibrationRms">,
): Severity {
  if (reading.flame) return "CRITICAL";
  if (reading.gasAdc >= 650 || reading.surfaceTemperatureC >= 85) return "CRITICAL";

  const surfaceHot = reading.surfaceTemperatureC >= 70;
  if ((surfaceHot && reading.gasAdc >= 450) || (reading.vibrationRms >= 3 && surfaceHot)) {
    return "CRITICAL";
  }
  if (reading.gasAdc >= 450 || surfaceHot || reading.vibrationRms >= 3) return "WARNING";
  return "NORMAL";
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function generateReadings(): Reading[] {
  const random = mulberry32(0x5eed1234);
  const jitter = (amplitude: number) => (random() - 0.5) * 2 * amplitude;
  const readings: Reading[] = [];

  for (let cycle = 0; cycle < CYCLES; cycle++) {
    for (let index = 0; index < CHECKPOINT_ORDER.length; index++) {
      const checkpoint = CHECKPOINT_ORDER[index];
      const base = BASELINES[checkpoint];
      const anomaly = ANOMALIES[cycle]?.[checkpoint] ?? {};

      const airTemperatureC = round(base.air + jitter(0.9) + (anomaly.flame ? 6 : 0), 1);
      const humidityPct = Math.round(Math.min(100, Math.max(0, base.humidity + jitter(2.5))));
      const pressureHPa = Math.round(base.pressure + jitter(1.2));
      const surfaceTemperatureC = round(
        Math.max(0, base.surface + jitter(2.2) + (anomaly.surface ?? 0)),
        1,
      );
      const gasAdc = Math.round(
        Math.min(1023, Math.max(0, base.gas + jitter(22) + (anomaly.gas ?? 0))),
      );
      const vibrationRms = round(
        Math.max(0, base.vibration + jitter(0.12) + (anomaly.vibration ?? 0)),
        2,
      );
      const batteryV = round(
        12.6 - (cycle / (CYCLES - 1)) * 1.15 + jitter(0.02),
        2,
      );
      const flame = anomaly.flame ?? false;

      readings.push({
        id: `r-${cycle}-${checkpoint}`,
        robotId: ROBOT_ID,
        checkpoint,
        severity: deriveSeverity({
          flame,
          gasAdc,
          surfaceTemperatureC,
          vibrationRms,
        }),
        timestamp: HISTORY_START + cycle * CYCLE_MS + index * DWELL_MS,
        airTemperatureC,
        humidityPct,
        pressureHPa,
        surfaceTemperatureC,
        gasAdc,
        flame,
        vibrationRms,
        batteryV,
      });
    }
  }

  return readings;
}

/** Chronological mock history (~7 days, one reading per checkpoint dwell). */
export const MOCK_READINGS: Reading[] = generateReadings();

export const LATEST_READING: Reading = MOCK_READINGS[MOCK_READINGS.length - 1];

/** Alias used by dashboard components. */
export const latestReading: Reading = LATEST_READING;

/** Last `limit` visits to one checkpoint (ascending), used for trends/sparklines. */
export function readingsAtCheckpoint(
  checkpoint: CheckpointId,
  limit = 12,
): Reading[] {
  return MOCK_READINGS.filter((reading) => reading.checkpoint === checkpoint).slice(
    -limit,
  );
}

/** Serialise a reading into the assumed raw JSON packet shape. */
export function toRawPacket(reading: Reading): RawPacket {
  return {
    robotId: reading.robotId,
    checkpoint: reading.checkpoint,
    severity: reading.severity,
    airTemperatureC: reading.airTemperatureC,
    humidityPct: reading.humidityPct,
    pressureHPa: reading.pressureHPa,
    surfaceTemperatureC: reading.surfaceTemperatureC,
    gasAdc: reading.gasAdc,
    flame: reading.flame,
    vibrationRms: reading.vibrationRms,
    batteryV: reading.batteryV,
    timestamp: new Date(reading.timestamp).toISOString(),
  };
}
