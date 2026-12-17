import { Bot, Route, ScanLine } from "lucide-react";
import { CHECKPOINTS } from "@/lib/mock/checkpoints";
import { navigationStatus } from "@/lib/mock/navigation";
import type { Severity } from "@/lib/mock/types";

const ACTIVE_RING: Record<Severity, string> = {
  NORMAL:
    "border-emerald-400 bg-emerald-500/15 text-emerald-300 ring-emerald-500/20",
  WARNING:
    "border-amber-400 bg-amber-500/15 text-amber-300 ring-amber-500/20",
  CRITICAL: "border-red-400 bg-red-500/15 text-red-300 ring-red-500/20",
};

export function CheckpointTrack({
  currentCheckpoint,
  severity,
}: {
  currentCheckpoint: number;
  severity: Severity;
}) {
  return (
    <section className="h-full rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Checkpoint track
          </h2>
          <p className="text-[11px] text-slate-500">
            Patrol route · 6 stations per loop
          </p>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-800/60 px-2.5 py-1 font-mono text-[11px] text-slate-300">
          CP {currentCheckpoint} / 6
        </span>
      </div>

      <div className="relative mt-5 pb-2">
        <div
          className="absolute left-[8%] right-[8%] top-[42px] h-px bg-slate-700/80"
          aria-hidden="true"
        />
        <ol className="relative z-10 grid grid-cols-6 gap-1">
          {CHECKPOINTS.map((cp) => {
            const active = cp.id === currentCheckpoint;
            return (
              <li key={cp.id} className="flex flex-col items-center text-center">
                <div className="flex h-6 items-center justify-center">
                  {active ? (
                    <span className="flex items-center gap-1 rounded-full bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-cyan-300">
                      <Bot className="size-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Robot</span>
                    </span>
                  ) : null}
                </div>
                <span
                  className={`flex size-9 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                    active
                      ? `${ACTIVE_RING[severity]} ring-4`
                      : "border-slate-700 bg-slate-900 text-slate-400"
                  }`}
                >
                  {cp.id}
                </span>
                <span
                  className={`mt-2 text-[10px] leading-tight sm:text-[11px] ${
                    active
                      ? "font-medium text-slate-100"
                      : "text-slate-500"
                  }`}
                >
                  {cp.name}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-950/50 px-2 py-1">
          <Route className="size-3.5 text-cyan-400" aria-hidden="true" />
          {navigationStatus.lineSensor} · Line:{" "}
          <span className="text-slate-200">{navigationStatus.lineStatus}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-950/50 px-2 py-1">
          <ScanLine className="size-3.5 text-cyan-400" aria-hidden="true" />
          {navigationStatus.obstacleSensor} · Obstacle:{" "}
          <span className="text-slate-200">
            {navigationStatus.obstacleCm} cm
          </span>
        </span>
      </div>
    </section>
  );
}
