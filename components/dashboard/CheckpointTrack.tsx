import { Bot, Route, ScanLine } from "lucide-react";
import { CHECKPOINTS } from "@/lib/mock/checkpoints";
import { navigationStatus } from "@/lib/mock/navigation";
import type { Severity } from "@/lib/mock/types";

const ACTIVE_RING: Record<Severity, string> = {
  NORMAL:
    "border-emerald-400/60 bg-emerald-500/10 text-emerald-300 ring-emerald-500/10",
  WARNING:
    "border-amber-400/60 bg-amber-500/10 text-amber-300 ring-amber-500/10",
  CRITICAL: "border-red-400/60 bg-red-500/10 text-red-300 ring-red-500/10",
};

export function CheckpointTrack({
  currentCheckpoint,
  severity,
}: {
  currentCheckpoint: number;
  severity: Severity;
}) {
  const progress = Math.min(1, Math.max(0, (currentCheckpoint - 1) / 5));

  return (
    <section className="flex h-full flex-col rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-medium text-ink">Checkpoint track</h2>
          <p className="mt-0.5 text-[11px] text-faint">
            Patrol route · 6 stations per loop
          </p>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted">
          CP {currentCheckpoint} <span className="text-faint">/ 6</span>
        </span>
      </div>

      <div className="relative mt-6 pb-1">
        <div
          className="absolute left-[8.333%] right-[8.333%] top-[36px] h-px bg-white/10"
          aria-hidden="true"
        />
        <div
          className="absolute left-[8.333%] top-[36px] h-px bg-white/30"
          style={{ width: `calc((100% - 16.666%) * ${progress})` }}
          aria-hidden="true"
        />
        <ol className="relative z-10 grid grid-cols-6 gap-1">
          {CHECKPOINTS.map((cp) => {
            const active = cp.id === currentCheckpoint;
            return (
              <li key={cp.id} className="flex flex-col items-center text-center">
                <div className="flex h-5 items-center justify-center">
                  {active ? (
                    <span className="inline-flex items-center gap-1 text-[9px] font-medium uppercase tracking-[0.12em] text-muted">
                      <Bot className="size-3" aria-hidden="true" />
                      <span className="hidden sm:inline">Robot</span>
                    </span>
                  ) : null}
                </div>
                <span
                  className={`mt-2 flex size-8 items-center justify-center rounded-full border font-mono text-[11px] transition-colors ${
                    active
                      ? `${ACTIVE_RING[severity]} ring-4`
                      : "border-line bg-panel-raised text-faint"
                  }`}
                >
                  {cp.id}
                </span>
                <span
                  className={`mt-2.5 text-[10px] leading-tight sm:text-[11px] ${
                    active ? "font-medium text-ink" : "text-faint"
                  }`}
                >
                  {cp.name}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-auto flex flex-wrap gap-2 border-t border-line pt-4 text-[10px] text-faint">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-panel-raised px-2.5 py-1.5 font-mono">
          <Route className="size-3 text-faint" aria-hidden="true" />
          {navigationStatus.lineSensor} · Line:{" "}
          <span className="text-zinc-300">{navigationStatus.lineStatus}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-panel-raised px-2.5 py-1.5 font-mono">
          <ScanLine className="size-3 text-faint" aria-hidden="true" />
          {navigationStatus.obstacleSensor} · Obstacle:{" "}
          <span className="text-zinc-300">{navigationStatus.obstacleCm} cm</span>
        </span>
      </div>
    </section>
  );
}
