import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { METRICS, METRIC_BY_KEY, type MetricKey } from "@/lib/analytics";
import { formatDateTime, formatNumber, formatTime } from "@/lib/format";
import type { Reading } from "@/lib/mock/types";

export function MetricChart({
  readings,
  metricKey,
  onMetricChange,
}: {
  readings: Reading[];
  metricKey: MetricKey;
  onMetricChange: (key: MetricKey) => void;
}) {
  const metric = METRIC_BY_KEY[metricKey];
  const data = readings.map((reading) => ({
    ts: reading.timestamp,
    value: reading[metricKey],
  }));

  return (
    <section className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-slate-200">
            Sensor trend
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {metric.sensor} · {metric.label} ({metric.unit}) over the selected range
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-500">
          Metric
          <select
            value={metricKey}
            onChange={(event) => onMetricChange(event.target.value as MetricKey)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
          >
            {METRICS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="ts"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(value: number) => formatTime(value)}
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={{ stroke: "#1e293b" }}
              tickLine={false}
              minTickGap={48}
            />
            <YAxis
              tickFormatter={(value: number) => formatNumber(value, metric.decimals)}
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={64}
              domain={["auto", "auto"]}
            />
            <Tooltip
              cursor={{ stroke: "#334155", strokeDasharray: "3 3" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const value = Number(payload[0]?.value);
                return (
                  <div className="rounded-lg border border-slate-700 bg-slate-950/95 px-3 py-2 text-xs shadow-xl">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                      {formatDateTime(Number(label))} UTC
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-100">
                      {formatNumber(value, metric.decimals)}{" "}
                      <span className="text-slate-400">{metric.unit}</span>
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">{metric.sensor}</p>
                  </div>
                );
              }}
            />
            {metric.warn != null ? (
              <ReferenceLine
                y={metric.warn}
                stroke="#fbbf24"
                strokeDasharray="5 4"
                strokeOpacity={0.75}
                label={{
                  value: `WARN ${metric.warn}`,
                  position: "insideTopRight",
                  fill: "#fbbf24",
                  fontSize: 10,
                }}
              />
            ) : null}
            {metric.crit != null ? (
              <ReferenceLine
                y={metric.crit}
                stroke="#f87171"
                strokeDasharray="5 4"
                strokeOpacity={0.75}
                label={{
                  value: `CRIT ${metric.crit}`,
                  position: "insideTopRight",
                  fill: "#f87171",
                  fontSize: 10,
                }}
              />
            ) : null}
            <Line
              type="monotone"
              dataKey="value"
              stroke="#22d3ee"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#22d3ee", stroke: "#0f172a", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-cyan-400" />
          {metric.label}
        </span>
        {metric.warn != null ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-amber-400/80" />
            Warning threshold
          </span>
        ) : null}
        {metric.crit != null ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-red-400/80" />
            Critical threshold
          </span>
        ) : null}
        <span className="ml-auto font-mono">{data.length} readings</span>
      </div>
    </section>
  );
}
