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
    <section className="flex h-full flex-col rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-medium text-ink">Active alerts</h2>
          <p className="mt-0.5 text-[11px] text-faint">
            Latest reading · current checkpoint
          </p>
        </div>
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${
            alerts.length
              ? "border-amber-500/25 bg-amber-500/10 text-amber-400"
              : "border-line bg-panel-raised text-faint"
          }`}
        >
          <BellRing className="size-3.5" aria-hidden="true" />
        </span>
      </div>

      {alerts.length === 0 ? (
        <EmptyState
          icon={CircleCheck}
          title="No active alerts"
          description="All sensors are within their normal range."
          iconClassName="border border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-400"
          className="mt-2"
        />
      ) : (
        <ul className="mt-4 space-y-2">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <button
                type="button"
                onClick={() => onSelect?.(alert.field)}
                className="group flex w-full items-start gap-3 rounded-lg border border-line bg-panel-raised p-3 text-left transition-colors hover:border-line-strong hover:bg-panel-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <span
                  className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                    alert.severity === "CRITICAL"
                      ? "bg-red-400"
                      : "bg-amber-400"
                  }`}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-ink">
                      {alert.sensor}
                    </span>
                    <SeverityPill severity={alert.severity} />
                  </span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-muted">
                    {alert.message}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {alerts.length > 0 ? (
        <p className="mt-auto pt-3 text-[10px] text-faint">
          Click an alert to highlight the sensor card.
        </p>
      ) : null}
    </section>
  );
}
