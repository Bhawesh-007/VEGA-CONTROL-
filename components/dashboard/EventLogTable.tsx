import { History } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { SeverityPill } from "@/components/common/SeverityPill";
import { formatTimeUTC } from "@/lib/format";
import { getCheckpointName } from "@/lib/mock/checkpoints";
import type { EventEntry } from "@/lib/mock/types";

export function EventLogTable({ events }: { events: EventEntry[] }) {
  return (
    <section className="flex h-full flex-col rounded-xl border border-line bg-panel p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-medium text-ink">Event log</h2>
          <p className="mt-0.5 text-[11px] text-faint">
            Warning &amp; critical events · newest first
          </p>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted">
          {events.length}
        </span>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={History}
          title="No events yet"
          description="Warning and critical readings will appear here."
          className="mt-2"
        />
      ) : (
        <div className="mt-4 max-h-[340px] flex-1 overflow-auto rounded-lg border border-line">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-panel-raised font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              <tr>
                <th scope="col" className="border-b border-line px-3 py-2.5 font-medium">
                  Time UTC
                </th>
                <th scope="col" className="border-b border-line px-3 py-2.5 font-medium">
                  Checkpoint
                </th>
                <th scope="col" className="border-b border-line px-3 py-2.5 font-medium">
                  Severity
                </th>
                <th scope="col" className="border-b border-line px-3 py-2.5 font-medium">
                  Summary
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {events.map((event) => (
                <tr
                  key={event.id}
                  className="transition-colors hover:bg-white/[0.025]"
                >
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] tabular-nums text-faint">
                    {formatTimeUTC(event.timestamp)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-muted">
                    CP {event.checkpoint}
                    <span className="text-faint">
                      {" "}
                      · {getCheckpointName(event.checkpoint)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <SeverityPill severity={event.severity} />
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-zinc-300">
                    {event.summary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
