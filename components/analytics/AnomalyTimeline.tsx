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
    <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-medium text-ink">Anomaly timeline</h2>
          <p className="mt-0.5 text-[11px] text-faint">
            WARNING and CRITICAL readings across checkpoints and time (UTC)
          </p>
        </div>
        <div className="flex items-center gap-4 text-[10px] text-muted">
          {series.map((entry) => (
            <span key={entry.severity} className="inline-flex items-center gap-1.5">
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: SEVERITY_COLORS[entry.severity] }}
              />
              <span className="font-mono tracking-wide">{entry.severity}</span>
              <span className="font-mono text-faint">({entry.points.length})</span>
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
              <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="x"
                name="Time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(value: number) => formatDayTime(value)}
                tick={{ fill: "#71717a", fontSize: 10 }}
                axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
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
                tick={{ fill: "#71717a", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={76}
              />
              <ZAxis range={[70, 70]} />
              <Tooltip
                cursor={{ strokeDasharray: "3 3", stroke: "rgba(255,255,255,0.14)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const point = payload[0]?.payload as AnomalyPoint | undefined;
                  if (!point) return null;
                  const reading = point.reading;
                  return (
                    <div className="max-w-[260px] rounded-lg border border-line-strong bg-panel-raised px-3 py-2 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className="font-mono text-[10px] font-semibold uppercase tracking-wider"
                          style={{ color: SEVERITY_COLORS[reading.severity] }}
                        >
                          {reading.severity}
                        </span>
                        <span className="font-mono text-[10px] text-faint">
                          {formatDateTime(reading.timestamp)} UTC
                        </span>
                      </div>
                      <p className="mt-1 font-medium text-zinc-200">
                        CP {reading.checkpoint} · {checkpointName(reading.checkpoint)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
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
                  stroke="#0f0f12"
                  strokeWidth={1.5}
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
