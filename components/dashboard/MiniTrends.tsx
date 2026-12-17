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
  id: string;
  title: string;
  sensor: string;
  value: string;
  unit: string;
  dataKey: TrendKey;
  color: string;
  data: TrendPoint[];
  limits: Array<{ value: number; label: string; color: string }>;
}

function TrendBlock({
  id,
  title,
  sensor,
  value,
  unit,
  dataKey,
  color,
  data,
  limits,
}: TrendBlockProps) {
  const gradientId = `trend-${id}`;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
          <span className="truncate text-xs font-medium text-slate-200">
            {title}
          </span>
          <span className="hidden truncate text-[11px] text-slate-500 sm:inline">
            · {sensor}
          </span>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-slate-300">
          {value} <span className="text-slate-500">{unit}</span>
        </span>
      </div>

      <div className="mt-1 h-24 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 6, right: 8, bottom: 0, left: -16 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1e293b"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fill: "#64748b", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              minTickGap={28}
            />
            <YAxis
              tick={{ fill: "#64748b", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
                borderRadius: 8,
                fontSize: 11,
              }}
              labelStyle={{ color: "#94a3b8" }}
              itemStyle={{ color: "#e2e8f0" }}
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
                ifOverflow="extendDomain"
                label={{
                  value: limit.label,
                  position: "insideTopRight",
                  fill: limit.color,
                  fontSize: 9,
                }}
              />
            ))}
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
              dot={false}
              activeDot={{ r: 3 }}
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
      <section className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-slate-100">Recent trends</h2>
        <p className="mt-2 text-xs text-slate-500">No history yet.</p>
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
    <section className="h-full rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Recent trends
          </h2>
          <p className="text-[11px] text-slate-500">
            Last {history.length} visits to {getCheckpointName(latest.checkpoint)}{" "}
            (CP {latest.checkpoint}) · dashed lines = thresholds
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-4 divide-y divide-slate-800/70">
        <TrendBlock
          id="surface"
          title="Surface temperature"
          sensor="MLX90614"
          value={latest.surfaceTemperatureC.toFixed(1)}
          unit="°C"
          dataKey="surfaceTemperatureC"
          color="#fb923c"
          data={data}
          limits={[
            {
              value: THRESHOLDS.surfaceTemp.warning,
              label: "Warn",
              color: "#f59e0b",
            },
            {
              value: THRESHOLDS.surfaceTemp.critical,
              label: "Crit",
              color: "#ef4444",
            },
          ]}
        />
        <div className="pt-4">
          <TrendBlock
            id="gas"
            title="Gas / smoke"
            sensor="MQ-2"
            value={`${latest.gasAdc}`}
            unit="ADC"
            dataKey="gasAdc"
            color="#fbbf24"
            data={data}
            limits={[
              {
                value: THRESHOLDS.gasAdc.warning,
                label: "Warn",
                color: "#f59e0b",
              },
              {
                value: THRESHOLDS.gasAdc.critical,
                label: "Crit",
                color: "#ef4444",
              },
            ]}
          />
        </div>
        <div className="pt-4">
          <TrendBlock
            id="vibration"
            title="Vibration"
            sensor="MPU6050"
            value={latest.vibrationRms.toFixed(2)}
            unit="RMS"
            dataKey="vibrationRms"
            color="#c084fc"
            data={data}
            limits={[
              {
                value: THRESHOLDS.vibrationRms.warning,
                label: "Warn",
                color: "#f59e0b",
              },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
