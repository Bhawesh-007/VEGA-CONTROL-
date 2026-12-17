import { Braces, ChevronDown } from "lucide-react";
import type { RawPacket } from "@/lib/mock/types";

export function RawPacketViewer({ packet }: { packet: RawPacket }) {
  return (
    <details className="group rounded-xl border border-line bg-panel">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/25 [&::-webkit-details-marker]:hidden sm:px-5">
        <span className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-raised text-faint">
            <Braces className="size-4" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-[13px] font-medium text-ink">
              Raw JSON packet
            </span>
            <span className="mt-0.5 block text-[11px] text-faint">
              Latest reading in the assumed JSON shape (docs/PHASE_PLAN.md)
            </span>
          </span>
        </span>
        <ChevronDown
          className="size-4 shrink-0 text-faint transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-line p-4 sm:px-5">
        <pre className="overflow-x-auto rounded-lg border border-line bg-canvas p-4 font-mono text-[11px] leading-relaxed text-muted">
          {JSON.stringify(packet, null, 2)}
        </pre>
      </div>
    </details>
  );
}
