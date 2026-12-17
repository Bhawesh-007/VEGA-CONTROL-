import type { Checkpoint, CheckpointId } from "./types";

/** Stations along the patrol track, in visiting order. */
export const CHECKPOINTS: Checkpoint[] = [
  { id: 1, name: "Cold Store", shortName: "Cold Store" },
  { id: 2, name: "Warehouse", shortName: "Warehouse" },
  { id: 3, name: "Electrical Room", shortName: "Electrical" },
  { id: 4, name: "Motor Bay", shortName: "Motor Bay" },
  { id: 5, name: "Chemical Store", shortName: "Chemical" },
  { id: 6, name: "Packaging", shortName: "Packaging" },
];

const CHECKPOINT_BY_ID = new Map<CheckpointId, Checkpoint>(
  CHECKPOINTS.map((checkpoint) => [checkpoint.id, checkpoint]),
);

export function checkpointName(id: number): string {
  return CHECKPOINT_BY_ID.get(id as CheckpointId)?.name ?? `Checkpoint ${id}`;
}

export function checkpointShortName(id: number): string {
  return CHECKPOINT_BY_ID.get(id as CheckpointId)?.shortName ?? `CP${id}`;
}

/** Alias kept for dashboard components. */
export const getCheckpointName = checkpointName;
