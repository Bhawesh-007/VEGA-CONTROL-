import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "VEGA-Patrol — Inspection Dashboard",
    template: "%s · VEGA-Patrol",
  },
  description:
    "Autonomous line-following inspection robot dashboard with multi-sensor anomaly monitoring for warehouses and industrial plants.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 font-sans text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
