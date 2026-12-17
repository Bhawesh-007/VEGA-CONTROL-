import { BatteryMedium, Bot, MapPin } from "lucide-react";
import { batteryPercent } from "@/lib/format";
import { getCheckpointName } from "@/lib/mock/checkpoints";

const CHIP =
  "inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 py-1 text-[11px] text-muted";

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
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className={`${CHIP} border-emerald-500/20 bg-emerald-500/[0.06] text-emerald-300/90`}>
        <span className="relative flex size-1.5" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-50" />
          <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
        </span>
        Online
      </span>
      <span className={CHIP}>
        <Bot className="size-3 text-faint" aria-hidden="true" />
        <span className="font-mono text-[10px] tracking-wide">{robotId}</span>
      </span>
      <span className={CHIP}>
        <MapPin className="size-3 text-faint" aria-hidden="true" />
        CP {checkpoint} · {getCheckpointName(checkpoint)}
      </span>
      <span className={CHIP}>
        <BatteryMedium className="size-3 text-faint" aria-hidden="true" />
        <span className="font-mono text-[10px] tabular-nums">
          {batteryV.toFixed(2)} V · {pct}%
        </span>
      </span>
    </div>
  );
}
