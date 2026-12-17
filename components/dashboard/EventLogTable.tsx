import { History } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { SeverityPill } from "@/components/common/SeverityPill";
import { formatTimeUTC } from "@/lib/format";
import { getCheckpointName } from "@/lib/mock/checkpoints";
import type { EventEntry } from "@/lib/mock/types";

export function EventLogTable({ events }: { events: EventEntry[] }) {
  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Event log</h2>
          <p className="text-[11px] text-slate-500">
            Warning &amp; critical events · newest first
          </p>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-800/60 px-2 py-0.5 font-mono text-[11px] text-slate-300">
          {events.length}
        </span>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={History}
          title="No events yet"
          description="Warning and critical readings will appear here."
          className="mt-4"
        />
      ) : (
        <div className="mt-3 max-h-[330px] flex-1 overflow-auto rounded-lg border border-slate-800/80">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-slate-900 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Time (UTC)
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Checkpoint
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Severity
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Summary
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {events.map((event) => (
                <tr
                  key={event.id}
                  className="bg-slate-950/30 transition-colors hover:bg-slate-800/30"
                >
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-slate-400">
                    {formatTimeUTC(event.timestamp)}
                  </td>
                  <td className="px-3 py-2 text-slate-300">
                    CP {event.checkpoint}{" "}
                    <span className="text-slate-500">
                      · {getCheckpointName(event.checkpoint)}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <SeverityPill severity={event.severity} />
                  </td>
                  <td className="px-3 py-2 text-slate-300">{event.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
