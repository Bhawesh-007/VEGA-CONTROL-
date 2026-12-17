"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Clock3, LayoutDashboard, ShieldCheck } from "lucide-react";
import { SourceBadge } from "@/components/common/SourceBadge";
import { SoundToggle } from "@/components/layout/SoundToggle";
import { checkpointName } from "@/lib/mock/checkpoints";
import { LATEST_READING } from "@/lib/mock/readings";

const NAV_ITEMS = [
  { href: "/user/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/user/analytics", label: "Analytics", icon: BarChart3 },
] as const;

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

  const latest = LATEST_READING;
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="mx-auto flex h-14 w-full max-w-[1320px] items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Link
          href="/user/dashboard"
          className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          aria-label="VEGA-Patrol home"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-panel-raised text-ink">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
          </span>
          <span className="text-[13px] font-semibold tracking-[-0.01em] text-ink">
            VEGA<span className="text-faint">·</span>Patrol
          </span>
        </Link>

        <span
          className="hidden h-4 w-px bg-line-strong sm:block"
          aria-hidden="true"
        />

        <nav className="flex items-center gap-0.5" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 sm:px-2.5 ${
                  active
                    ? "bg-white/[0.07] text-ink"
                    : "text-faint hover:bg-white/[0.04] hover:text-muted"
                }`}
              >
                <item.icon
                  className="hidden size-3.5 sm:block"
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 font-mono text-[11px] text-faint xl:flex">
            <span className="relative flex size-1.5" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
            </span>
            <span className="text-muted">{latest.robotId}</span>
            <span className="text-white/20">/</span>
            <span>
              CP {latest.checkpoint} {checkpointName(latest.checkpoint)}
            </span>
            <span className="text-white/20">/</span>
            <span>{latest.batteryV.toFixed(2)} V</span>
          </div>

          <div className="hidden md:block">
            <SourceBadge />
          </div>

          {pathname === "/user/dashboard" ? (
            <SoundToggle severity={latest.severity} />
          ) : null}

          <span
            className="hidden h-4 w-px bg-line-strong sm:block"
            aria-hidden="true"
          />

          <span className="hidden items-center gap-1.5 font-mono text-[11px] tabular-nums text-muted sm:flex">
            <Clock3 className="size-3.5 text-faint" aria-hidden="true" />
            {clock ?? "--:--:--"}
          </span>
        </div>
      </div>
    </header>
  );
}
