"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Clock3 } from "lucide-react";
import { SourceBadge } from "@/components/common/SourceBadge";
import { SoundToggle } from "@/components/layout/SoundToggle";
import { checkpointName } from "@/lib/mock/checkpoints";
import { LATEST_READING } from "@/lib/mock/readings";

const PAGE_TITLES: Record<string, string> = {
  "/user/analytics": "Analytics",
  "/user/dashboard": "Dashboard",
  "/analytics": "Analytics",
};

const pad = (value: number) => String(value).padStart(2, "0");

export function TopBar() {
  const pathname = usePathname();
  const [clock, setClock] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(
        `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
      );
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const pageTitle = PAGE_TITLES[pathname] ?? "Console";
  const latest = LATEST_READING;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-800 bg-slate-950/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="hidden min-w-0 sm:block">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          VEGA-Patrol / Operations
        </p>
        <p className="truncate text-sm font-semibold text-slate-100">{pageTitle}</p>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <SourceBadge />

        {pathname === "/user/dashboard" ? (
          <SoundToggle severity={latest.severity} />
        ) : null}

        <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 sm:flex">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          <span className="font-medium">PATROL</span>
          <span className="text-slate-600">·</span>
          <span className="hidden lg:inline">
            CP {latest.checkpoint} {checkpointName(latest.checkpoint)}
          </span>
          <span className="lg:hidden">CP {latest.checkpoint}</span>
          <span className="text-slate-600">·</span>
          <span className="font-mono tabular-nums">{latest.batteryV.toFixed(2)} V</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/70 px-3 py-1.5 font-mono text-xs tabular-nums text-slate-300">
          <Clock3 className="size-3.5 text-slate-500" />
          {clock ?? "--:--:--"}
        </div>
      </div>
    </header>
  );
}
