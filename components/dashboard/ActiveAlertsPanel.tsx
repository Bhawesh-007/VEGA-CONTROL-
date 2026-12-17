"use client";

import { BellRing, CircleCheck } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { SeverityPill } from "@/components/common/SeverityPill";
import type { ActiveAlert, KpiField } from "@/lib/mock/types";

export function ActiveAlertsPanel({
  alerts,
  onSelect,
}: {
  alerts: ActiveAlert[];
  onSelect?: (field: KpiField) => void;
}) {
  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Active alerts
          </h2>
          <p className="text-[11px] text-slate-500">
            Latest reading · current checkpoint
          </p>
        </div>
        <span
          className={`inline-flex size-7 items-center justify-center rounded-full ${
            alerts.length
              ? "bg-amber-500/15 text-amber-400"
              : "bg-emerald-500/15 text-emerald-400"
          }`}
        >
          <BellRing className="size-4" aria-hidden="true" />
        </span>
      </div>

      {alerts.length === 0 ? (
        <EmptyState
          icon={CircleCheck}
          title="No active alerts"
          description="All sensors are within their normal range."
          iconClassName="bg-emerald-500/10 text-emerald-400"
          className="mt-4"
        />
      ) : (
        <ul className="mt-4 space-y-2">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <button
                type="button"
                onClick={() => onSelect?.(alert.field)}
                className="group flex w-full items-start gap-3 rounded-lg border border-slate-800 bg-slate-950/40 p-3 text-left transition-colors hover:border-slate-600 hover:bg-slate-800/40"
              >
                <span
                  className={`mt-1 size-2 shrink-0 rounded-full ${
                    alert.severity === "CRITICAL"
                      ? "bg-red-400"
                      : "bg-amber-400"
                  }`}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      {alert.sensor}
                    </span>
                    <SeverityPill severity={alert.severity} />
                  </span>
                  <span className="mt-1 block text-xs text-slate-400 group-hover:text-slate-300">
                    {alert.message}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {alerts.length > 0 ? (
        <p className="mt-auto pt-3 text-[10px] text-slate-500">
          Click an alert to highlight the sensor card.
        </p>
      ) : null}
    </section>
  );
}
