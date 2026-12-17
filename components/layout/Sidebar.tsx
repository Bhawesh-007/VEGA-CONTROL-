"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutDashboard, Radio, ShieldCheck } from "lucide-react";

const NAV_ITEMS = [
  { href: "/user/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/user/analytics", label: "Analytics", icon: BarChart3 },
] as const;

function Brand() {
  return (
    <Link href="/user/dashboard" className="flex items-center gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
        <ShieldCheck className="size-4" />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-wide text-slate-100">
          VEGA-Patrol
        </span>
        <span className="block text-[10px] uppercase tracking-[0.18em] text-slate-500">
          Inspection console
        </span>
      </span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* Compact bar for small screens */}
      <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-950/95 px-4 py-3 md:hidden">
        <Brand />
        <nav className="ml-auto flex items-center gap-1" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-cyan-500/10 text-cyan-300 ring-1 ring-inset ring-cyan-500/25"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Fixed sidebar for tablet and up */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-800 bg-slate-950/95 md:flex">
        <div className="flex h-16 items-center border-b border-slate-800 px-5">
          <Brand />
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            Operations
          </p>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-cyan-500/10 text-cyan-300 ring-1 ring-inset ring-cyan-500/20"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                }`}
              >
                <item.icon
                  className={`size-4 ${
                    active ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300"
                  }`}
                />
                <span>{item.label}</span>
                {active ? (
                  <span className="ml-auto size-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Radio className="size-3.5 text-cyan-400" />
              Demo data source
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              All readings are deterministic mock data. No hardware is connected.
            </p>
          </div>
          <p className="mt-3 px-1 text-[10px] uppercase tracking-widest text-slate-600">
            VEGA-Patrol · v0.1
          </p>
        </div>
      </aside>
    </>
  );
}
