import { Braces, ChevronDown } from "lucide-react";
import type { RawPacket } from "@/lib/mock/types";

export function RawPacketViewer({ packet }: { packet: RawPacket }) {
  return (
    <details className="group rounded-xl border border-slate-800/80 bg-slate-900/60">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden sm:px-5">
        <span className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
            <Braces className="size-4" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-slate-100">
              Raw JSON packet
            </span>
            <span className="block text-[11px] text-slate-500">
              Latest reading in the assumed JSON shape (docs/PHASE_PLAN.md)
            </span>
          </span>
        </span>
        <ChevronDown
          className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-slate-800/80 p-4 sm:px-5">
        <pre className="overflow-x-auto rounded-lg bg-slate-950/60 p-4 font-mono text-xs leading-relaxed text-slate-300">
          {JSON.stringify(packet, null, 2)}
        </pre>
      </div>
    </details>
  );
}
