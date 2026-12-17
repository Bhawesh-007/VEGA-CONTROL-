const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const pad = (value: number) => String(value).padStart(2, "0");

/** "14:05" in UTC. */
export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

/** "Dec 15, 14:05" in UTC. */
export function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${formatTime(timestamp)}`;
}

/** "Dec 15 14:05" in UTC — compact form for chart axes. */
export function formatDayTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()} ${formatTime(timestamp)}`;
}

/** "19:00" for an hour-of-day column. */
export function formatHour(hour: number): string {
  return `${pad(hour)}:00`;
}

export function formatNumber(value: number, decimals = 1): string {
  return value.toFixed(decimals);
}

/** "14:05" in UTC (dashboard alias of formatTime). */
export const formatTimeUTC = formatTime;

/** Compact "14:05" UTC axis label (dashboard alias of formatTime). */
export const formatShortTimeUTC = formatTime;

/** 3S Li-ion pack: map 10.5 V (empty) – 12.6 V (full) to 0–100 %. */
export function batteryPercent(voltage: number): number {
  const empty = 10.5;
  const full = 12.6;
  const pct = ((voltage - empty) / (full - empty)) * 100;
  return Math.round(Math.min(100, Math.max(0, pct)));
}
