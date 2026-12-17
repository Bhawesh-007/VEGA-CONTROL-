import { Database } from "lucide-react";

/** Shows where the displayed data comes from. Always "Mock data" for now. */
export function SourceBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300">
      <Database className="size-3" />
      Mock data
    </span>
  );
}
