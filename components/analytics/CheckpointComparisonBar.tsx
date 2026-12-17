import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  averageByCheckpoint,
  METRIC_BY_KEY,
  type MetricKey,
} from "@/lib/analytics";
import { formatNumber } from "@/lib/format";
import type { Reading } from "@/lib/mock/types";

export function CheckpointComparisonBar({
  readings,
  metricKey,
}: {
  readings: Reading[];
  metricKey: MetricKey;
}) {
  const metric = METRIC_BY_KEY[metricKey];
  const data = averageByCheckpoint(readings, metricKey).filter(
    (entry) => entry.value != null,
  );

  return (
    <section className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-slate-200">
          Avg {metric.shortLabel.toLowerCase()} by checkpoint
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          {metric.sensor} · mean {metric.label.toLowerCase()} ({metric.unit}) per station
        </p>
      </div>

      <div className="mt-2 h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="shortName"
              tick={{ fill: "#64748b", fontSize: 10 }}
              axisLine={{ stroke: "#1e293b" }}
              tickLine={false}
              interval={0}
            />
            <YAxis
              tickFormatter={(value: number) => formatNumber(value, metric.decimals)}
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip
              cursor={{ fill: "rgba(30, 41, 59, 0.5)" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const entry = payload[0]?.payload as {
                  name: string;
                  value: number;
                };
                return (
                  <div className="rounded-lg border border-slate-700 bg-slate-950/95 px-3 py-2 text-xs shadow-xl">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                      {entry.name}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-100">
                      {formatNumber(entry.value, metric.decimals)}{" "}
                      <span className="text-slate-400">{metric.unit}</span>
                    </p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="value"
              fill="#22d3ee"
              fillOpacity={0.8}
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
