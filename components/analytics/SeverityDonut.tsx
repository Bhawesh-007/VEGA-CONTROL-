import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SEVERITY_COLORS, SEVERITY_ORDER, severityCounts } from "@/lib/analytics";
import type { Reading } from "@/lib/mock/types";

export function SeverityDonut({ readings }: { readings: Reading[] }) {
  const counts = severityCounts(readings);
  const total = readings.length;
  const data = SEVERITY_ORDER.map((severity) => ({
    name: severity,
    value: counts[severity],
  })).filter((entry) => entry.value > 0);

  return (
    <section className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-slate-200">
          Severity distribution
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Share of NORMAL / WARNING / CRITICAL readings in range
        </p>
      </div>

      <div className="relative mt-2 h-[240px] w-full">
        {total > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={62}
                outerRadius={92}
                paddingAngle={2}
                stroke="#0f172a"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={SEVERITY_COLORS[entry.name as keyof typeof SEVERITY_COLORS]}
                  />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const entry = payload[0]?.payload as { name: string; value: number };
                  const share = total > 0 ? ((entry.value / total) * 100).toFixed(1) : "0.0";
                  return (
                    <div className="rounded-lg border border-slate-700 bg-slate-950/95 px-3 py-2 text-xs shadow-xl">
                      <p
                        className="font-semibold uppercase tracking-wider"
                        style={{
                          color:
                            SEVERITY_COLORS[entry.name as keyof typeof SEVERITY_COLORS],
                        }}
                      >
                        {entry.name}
                      </p>
                      <p className="mt-1 font-mono text-slate-200">
                        {entry.value} readings · {share}%
                      </p>
                    </div>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : null}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {total}
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
            readings
          </span>
        </div>
      </div>

      <ul className="mt-1 space-y-1.5">
        {SEVERITY_ORDER.map((severity) => (
          <li key={severity} className="flex items-center gap-2 text-xs">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: SEVERITY_COLORS[severity] }}
            />
            <span className="text-slate-300">{severity}</span>
            <span className="ml-auto font-mono tabular-nums text-slate-400">
              {counts[severity]}
            </span>
            <span className="w-12 text-right font-mono tabular-nums text-slate-600">
              {total > 0 ? ((counts[severity] / total) * 100).toFixed(1) : "0.0"}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
