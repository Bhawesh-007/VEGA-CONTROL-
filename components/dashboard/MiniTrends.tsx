"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatShortTimeUTC } from "@/lib/format";
import { getCheckpointName } from "@/lib/mock/checkpoints";
import type { Reading } from "@/lib/mock/types";
import { THRESHOLDS } from "@/lib/severity";

interface TrendPoint {
  time: string;
  fullTime: string;
  surfaceTemperatureC: number;
  gasAdc: number;
  vibrationRms: number;
}

type TrendKey = "surfaceTemperatureC" | "gasAdc" | "vibrationRms";

interface TrendBlockProps {
  title: string;
  sensor: string;
  value: string;
  unit: string;
  dataKey: TrendKey;
  data: TrendPoint[];
  limits: Array<{ value: number; label: string; color: string; dy?: number }>;
}

function TrendBlock({
  title,
  sensor,
  value,
  unit,
  dataKey,
  data,
  limits,
}: TrendBlockProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-px w-2.5 shrink-0 bg-zinc-500"
            aria-hidden="true"
          />
          <span className="truncate text-xs font-medium text-zinc-200">
            {title}
          </span>
          <span className="hidden truncate font-mono text-[10px] uppercase tracking-[0.08em] text-faint sm:inline">
            {sensor}
          </span>
        </div>
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-200">
          {value} <span className="text-faint">{unit}</span>
        </span>
      </div>

      <div className="mt-2 h-[104px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 6, right: 8, bottom: 0, left: -16 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.06)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fill: "#71717a", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              minTickGap={28}
            />
            <YAxis
              tick={{ fill: "#71717a", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              cursor={{ stroke: "rgba(255,255,255,0.14)", strokeDasharray: "3 3" }}
              contentStyle={{
                backgroundColor: "#151518",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 10,
                fontSize: 11,
                boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
              }}
              labelStyle={{ color: "#a1a1aa" }}
              itemStyle={{ color: "#e4e4e7" }}
              labelFormatter={(_, payload) => {
                const point = payload?.[0]?.payload as
                  | TrendPoint
                  | undefined;
                return point?.fullTime ?? "";
              }}
              formatter={(val) => [`${String(val)} ${unit}`, title]}
            />
            {limits.map((limit) => (
              <ReferenceLine
                key={limit.label}
                y={limit.value}
                stroke={limit.color}
                strokeDasharray="4 4"
                strokeOpacity={0.75}
                ifOverflow="extendDomain"
                label={{
                  value: limit.label,
                  position: "insideTopRight",
                  fill: limit.color,
                  fontSize: 9,
                  dy: limit.dy,
                }}
              />
            ))}
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke="#e4e4e7"
              strokeWidth={1.5}
              fill="#e4e4e7"
              fillOpacity={0.06}
              isAnimationActive={false}
              dot={false}
              activeDot={{ r: 3, fill: "#fafafa", stroke: "#0f0f12" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function MiniTrends({ history }: { history: Reading[] }) {
  if (history.length === 0) {
    return (
      <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
        <h2 className="text-[13px] font-medium text-ink">Recent trends</h2>
        <p className="mt-2 text-[11px] text-faint">No history yet.</p>
      </section>
    );
  }

  const latest = history[history.length - 1];
  const data: TrendPoint[] = history.map((r) => ({
    time: formatShortTimeUTC(r.timestamp),
    fullTime: `${new Date(r.timestamp).toISOString().slice(0, 10)} ${formatShortTimeUTC(r.timestamp)} UTC`,
    surfaceTemperatureC: r.surfaceTemperatureC,
    gasAdc: r.gasAdc,
    vibrationRms: r.vibrationRms,
  }));

  return (
    <section className="flex h-full flex-col rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div>
        <h2 className="text-[13px] font-medium text-ink">Recent trends</h2>
        <p className="mt-0.5 text-[11px] text-faint">
          Last {history.length} visits to {getCheckpointName(latest.checkpoint)}{" "}
          (CP {latest.checkpoint}) · dashed lines = thresholds
        </p>
      </div>

      <div className="mt-4 flex-1 space-y-4 divide-y divide-line">
        <TrendBlock
          title="Surface temperature"
          sensor="MLX90614"
          value={latest.surfaceTemperatureC.toFixed(1)}
          unit="°C"
          dataKey="surfaceTemperatureC"
          data={data}
          limits={[
            {
              value: THRESHOLDS.surfaceTemp.warning,
              label: "Warn",
              color: "#f59e0b",
              dy: 10,
            },
            {
              value: THRESHOLDS.surfaceTemp.critical,
              label: "Crit",
              color: "#ef4444",
              dy: -5,
            },
          ]}
        />
        <div className="pt-4">
          <TrendBlock
            title="Gas / smoke"
            sensor="MQ-2"
            value={`${latest.gasAdc}`}
            unit="ADC"
            dataKey="gasAdc"
            data={data}
            limits={[
              {
                value: THRESHOLDS.gasAdc.warning,
                label: "Warn",
                color: "#f59e0b",
                dy: 10,
              },
              {
                value: THRESHOLDS.gasAdc.critical,
                label: "Crit",
                color: "#ef4444",
                dy: -5,
              },
            ]}
          />
        </div>
        <div className="pt-4">
          <TrendBlock
            title="Vibration"
            sensor="MPU6050"
            value={latest.vibrationRms.toFixed(2)}
            unit="RMS"
            dataKey="vibrationRms"
            data={data}
            limits={[
              {
                value: THRESHOLDS.vibrationRms.warning,
                label: "Warn",
                color: "#f59e0b",
                dy: -5,
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
