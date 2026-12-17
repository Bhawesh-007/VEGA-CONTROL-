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
    <section className="rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div>
        <h2 className="text-[13px] font-medium text-ink">Severity distribution</h2>
        <p className="mt-0.5 text-[11px] text-faint">
          Share of NORMAL / WARNING / CRITICAL readings in range
        </p>
      </div>

      <div className="relative mt-3 h-[210px] w-full">
        {total > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={84}
                paddingAngle={2}
                stroke="#0f0f12"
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
                    <div className="rounded-lg border border-line-strong bg-panel-raised px-3 py-2 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
                      <p
                        className="font-mono text-[10px] font-semibold uppercase tracking-wider"
                        style={{
                          color:
                            SEVERITY_COLORS[entry.name as keyof typeof SEVERITY_COLORS],
                        }}
                      >
                        {entry.name}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-zinc-200">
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
          <span className="font-mono text-[26px] font-semibold leading-none tabular-nums text-ink">
            {total}
          </span>
          <span className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-faint">
            readings
          </span>
        </div>
      </div>

      <ul className="mt-2 space-y-2 border-t border-line pt-4">
        {SEVERITY_ORDER.map((severity) => (
          <li key={severity} className="flex items-center gap-2 text-[11px]">
            <span
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: SEVERITY_COLORS[severity] }}
            />
            <span className="font-mono tracking-wide text-muted">{severity}</span>
            <span className="ml-auto font-mono tabular-nums text-zinc-200">
              {counts[severity]}
            </span>
            <span className="w-12 text-right font-mono tabular-nums text-faint">
              {total > 0 ? ((counts[severity] / total) * 100).toFixed(1) : "0.0"}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
