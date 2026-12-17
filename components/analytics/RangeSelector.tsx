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
      className="inline-flex rounded-lg border border-line bg-panel p-0.5"
    >
      {RANGES.map((range) => {
        const active = range.key === value;
        return (
          <button
            key={range.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(range.key)}
            className={`rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/25 ${
              active
                ? "bg-white/[0.08] text-ink"
                : "text-faint hover:text-muted"
            }`}
          >
            {range.label}
          </button>
        );
      })}
    </div>
  );
}
