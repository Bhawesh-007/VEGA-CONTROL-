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
    <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div>
        <h2 className="text-[13px] font-medium text-ink">
          Avg {metric.shortLabel.toLowerCase()} by checkpoint
        </h2>
        <p className="mt-0.5 text-[11px] text-faint">
          {metric.sensor} · mean {metric.label.toLowerCase()} ({metric.unit}) per station
        </p>
      </div>

      <div className="mt-3 h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="shortName"
              tick={{ fill: "#71717a", fontSize: 10 }}
              axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              tickLine={false}
              interval={0}
              angle={-28}
              textAnchor="end"
              height={50}
              tickMargin={8}
            />
            <YAxis
              tickFormatter={(value: number) => formatNumber(value, metric.decimals)}
              tick={{ fill: "#71717a", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={52}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const entry = payload[0]?.payload as {
                  name: string;
                  value: number;
                };
                return (
                  <div className="rounded-lg border border-line-strong bg-panel-raised px-3 py-2 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-faint">
                      {entry.name}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-ink">
                      {formatNumber(entry.value, metric.decimals)}{" "}
                      <span className="font-normal text-faint">{metric.unit}</span>
                    </p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="value"
              fill="#d4d4d8"
              fillOpacity={0.85}
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
