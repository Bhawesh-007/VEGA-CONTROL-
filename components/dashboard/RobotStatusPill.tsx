import { BatteryMedium, Bot, MapPin } from "lucide-react";
import { batteryPercent } from "@/lib/format";
import { getCheckpointName } from "@/lib/mock/checkpoints";

export function RobotStatusPill({
  robotId,
  checkpoint,
  batteryV,
}: {
  robotId: string;
  checkpoint: number;
  batteryV: number;
}) {
  const pct = batteryPercent(batteryV);

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-medium text-emerald-400">
        <span className="relative flex size-2" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
        </span>
        Online
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/60 px-2.5 py-1 text-slate-300">
        <Bot className="size-3.5 text-cyan-400" aria-hidden="true" />
        <span className="font-mono">{robotId}</span>
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/60 px-2.5 py-1 text-slate-300">
        <MapPin className="size-3.5 text-amber-400" aria-hidden="true" />
        CP {checkpoint} · {getCheckpointName(checkpoint)}
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/60 px-2.5 py-1 text-slate-300">
        <BatteryMedium className="size-3.5 text-emerald-400" aria-hidden="true" />
        {batteryV.toFixed(1)} V · {pct}%
      </span>
    </div>
  );
}
