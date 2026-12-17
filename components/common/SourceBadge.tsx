import { Database } from "lucide-react";

/** Shows where the displayed data comes from. Always "Mock data" for now. */
export function SourceBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-panel px-2 py-1 text-[10px] font-medium tracking-wide text-muted">
      <Database className="size-3 text-faint" aria-hidden="true" />
      Mock data
    </span>
  );
}
