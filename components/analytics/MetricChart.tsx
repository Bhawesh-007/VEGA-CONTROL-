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
    <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-medium text-ink">Sensor trend</h2>
          <p className="mt-0.5 text-[11px] text-faint">
            {metric.sensor} · {metric.label} ({metric.unit}) over the selected range
          </p>
        </div>
        <label className="flex items-center gap-2 text-[11px] text-faint">
          Metric
          <select
            value={metricKey}
            onChange={(event) => onMetricChange(event.target.value as MetricKey)}
            className="rounded-md border border-line bg-panel-raised px-2.5 py-1.5 text-[11px] font-medium text-ink outline-none transition-colors hover:border-line-strong focus:border-white/25"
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
            <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="ts"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(value: number) => formatTime(value)}
              tick={{ fill: "#71717a", fontSize: 10 }}
              axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              tickLine={false}
              minTickGap={48}
            />
            <YAxis
              tickFormatter={(value: number) => formatNumber(value, metric.decimals)}
              tick={{ fill: "#71717a", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={60}
              domain={["auto", "auto"]}
            />
            <Tooltip
              cursor={{ stroke: "rgba(255,255,255,0.14)", strokeDasharray: "3 3" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const value = Number(payload[0]?.value);
                return (
                  <div className="rounded-lg border border-line-strong bg-panel-raised px-3 py-2 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-faint">
                      {formatDateTime(Number(label))} UTC
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-ink">
                      {formatNumber(value, metric.decimals)}{" "}
                      <span className="font-normal text-faint">{metric.unit}</span>
                    </p>
                    <p className="mt-0.5 text-[10px] text-faint">{metric.sensor}</p>
                  </div>
                );
              }}
            />
            {metric.warn != null ? (
              <ReferenceLine
                y={metric.warn}
                stroke="#f59e0b"
                strokeDasharray="5 4"
                strokeOpacity={0.8}
                label={{
                  value: `WARN ${metric.warn}`,
                  position: "insideTopRight",
                  fill: "#f59e0b",
                  fontSize: 10,
                }}
              />
            ) : null}
            {metric.crit != null ? (
              <ReferenceLine
                y={metric.crit}
                stroke="#ef4444"
                strokeDasharray="5 4"
                strokeOpacity={0.8}
                label={{
                  value: `CRIT ${metric.crit}`,
                  position: "insideTopRight",
                  fill: "#ef4444",
                  fontSize: 10,
                }}
              />
            ) : null}
            <Line
              type="monotone"
              dataKey="value"
              stroke="#fafafa"
              strokeWidth={1.75}
              dot={false}
              activeDot={{ r: 3.5, fill: "#fafafa", stroke: "#0f0f12", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-faint">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-px w-4 rounded bg-zinc-300" />
          {metric.label}
        </span>
        {metric.warn != null ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-px w-4 rounded bg-amber-400/80" />
            Warning threshold
          </span>
        ) : null}
        {metric.crit != null ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-px w-4 rounded bg-red-400/80" />
            Critical threshold
          </span>
        ) : null}
        <span className="ml-auto font-mono">{data.length} readings</span>
      </div>
    </section>
  );
}
