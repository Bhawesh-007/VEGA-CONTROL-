import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { describeAnomaly, SEVERITY_COLORS } from "@/lib/analytics";
import { formatDateTime, formatDayTime } from "@/lib/format";
import { checkpointName, checkpointShortName } from "@/lib/mock/checkpoints";
import type { CheckpointId, Reading, Severity } from "@/lib/mock/types";

const ANOMALY_SEVERITIES: Severity[] = ["WARNING", "CRITICAL"];

interface AnomalyPoint {
  x: number;
  y: number;
  reading: Reading;
}

export function AnomalyTimeline({ readings }: { readings: Reading[] }) {
  const anomalies = readings
    .filter((reading) => reading.severity !== "NORMAL")
    .sort((a, b) => a.timestamp - b.timestamp);

  const series = ANOMALY_SEVERITIES.map((severity) => ({
    severity,
    points: anomalies
      .filter((reading) => reading.severity === severity)
      .map<AnomalyPoint>((reading) => ({
        x: reading.timestamp,
        y: reading.checkpoint,
        reading,
      })),
  }));

  return (
    <section className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-slate-200">
            Anomaly timeline
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            WARNING and CRITICAL readings across checkpoints and time (UTC)
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400">
          {series.map((entry) => (
            <span key={entry.severity} className="inline-flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: SEVERITY_COLORS[entry.severity] }}
              />
              {entry.severity}
              <span className="font-mono text-slate-500">({entry.points.length})</span>
            </span>
          ))}
        </div>
      </div>

      {anomalies.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="No anomalies in this range"
          description="WARNING and CRITICAL readings will appear here as soon as the patrol history contains them."
        />
      ) : (
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="x"
                name="Time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(value: number) => formatDayTime(value)}
                tick={{ fill: "#64748b", fontSize: 10 }}
                axisLine={{ stroke: "#1e293b" }}
                tickLine={false}
                minTickGap={40}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="Checkpoint"
                domain={[0.5, 6.5]}
                ticks={[1, 2, 3, 4, 5, 6]}
                tickFormatter={(value: number) => checkpointShortName(value as CheckpointId)}
                tick={{ fill: "#64748b", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={76}
              />
              <ZAxis range={[70, 70]} />
              <Tooltip
                cursor={{ strokeDasharray: "3 3", stroke: "#334155" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const point = payload[0]?.payload as AnomalyPoint | undefined;
                  if (!point) return null;
                  const reading = point.reading;
                  return (
                    <div className="max-w-[260px] rounded-lg border border-slate-700 bg-slate-950/95 px-3 py-2 text-xs shadow-xl">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className="font-semibold uppercase tracking-wider"
                          style={{ color: SEVERITY_COLORS[reading.severity] }}
                        >
                          {reading.severity}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          {formatDateTime(reading.timestamp)} UTC
                        </span>
                      </div>
                      <p className="mt-1 font-medium text-slate-200">
                        CP {reading.checkpoint} · {checkpointName(reading.checkpoint)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {describeAnomaly(reading)}
                      </p>
                    </div>
                  );
                }}
              />
              {series.map((entry) => (
                <Scatter
                  key={entry.severity}
                  name={entry.severity}
                  data={entry.points}
                  fill={SEVERITY_COLORS[entry.severity]}
                  fillOpacity={0.9}
                  stroke="#0f172a"
                  strokeWidth={1}
                  isAnimationActive={false}
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
