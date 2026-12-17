"use client";

import { Download } from "lucide-react";
import { readingsToCsv } from "@/lib/analytics";
import type { Reading } from "@/lib/mock/types";

export function ExportCsvButton({
  readings,
  label,
}: {
  readings: Reading[];
  label: string;
}) {
  const handleExport = () => {
    const csv = readingsToCsv(readings);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vega-patrol-analytics-${label.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={readings.length === 0}
      className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Download className="size-3.5" />
      Export CSV
    </button>
  );
}
