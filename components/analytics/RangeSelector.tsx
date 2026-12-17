import { RANGES, type RangeKey } from "@/lib/analytics";

export function RangeSelector({
  value,
  onChange,
}: {
  value: RangeKey;
  onChange: (next: RangeKey) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Time range"
      className="inline-flex rounded-lg border border-slate-800 bg-slate-900/70 p-1"
    >
      {RANGES.map((range) => {
        const active = range.key === value;
        return (
          <button
            key={range.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(range.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              active
                ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-inset ring-cyan-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {range.label}
          </button>
        );
      })}
    </div>
  );
}
