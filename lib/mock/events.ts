import { summarizeReading } from "../severity";
import { MOCK_READINGS } from "./readings";
import type { EventEntry } from "./types";

/** Event log entries derived from the mock history (newest first, capped at 50). */
export const events: EventEntry[] = MOCK_READINGS.filter(
  (reading) => reading.severity !== "NORMAL",
)
  .slice(-50)
  .reverse()
  .map((reading) => ({
    id: reading.id,
    timestamp: reading.timestamp,
    checkpoint: reading.checkpoint,
    severity: reading.severity,
    summary: summarizeReading(reading),
  }));
