"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import type { Severity } from "@/lib/mock/types";

/**
 * Dashboard-only alarm sound toggle. Off by default; the first click both
 * arms the alarm and satisfies the browser autoplay gesture requirement.
 */
export function SoundToggle({ severity }: { severity: Severity }) {
  const [enabled, setEnabled] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  const beep = () => {
    if (typeof window === "undefined") return;
    const AudioCtor = window.AudioContext;
    if (!AudioCtor) return;

    audioRef.current ??= new AudioCtor();
    const ctx = audioRef.current;
    if (ctx.state === "suspended") void ctx.resume();

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.18);
  };

  useEffect(() => {
    if (!enabled || severity !== "CRITICAL") return;
    beep();
    const interval = window.setInterval(beep, 2000);
    return () => window.clearInterval(interval);
  }, [enabled, severity]);

  useEffect(
    () => () => {
      void audioRef.current?.close();
      audioRef.current = null;
    },
    [],
  );

  const toggle = () => {
    setEnabled((current) => {
      const next = !current;
      if (next) beep(); // confirmation beep inside the user gesture
      return next;
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={
        enabled ? "Disable critical alarm sound" : "Enable critical alarm sound"
      }
      title={
        enabled ? "Critical alarm sound on" : "Critical alarm sound off"
      }
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${
        enabled
          ? "border-white/20 bg-white/[0.08] text-ink"
          : "border-line bg-panel text-muted hover:border-line-strong hover:text-ink"
      }`}
    >
      {enabled ? (
        <Volume2 className="size-3.5" aria-hidden="true" />
      ) : (
        <VolumeX className="size-3.5 text-faint" aria-hidden="true" />
      )}
      <span className="hidden lg:inline">Alarm</span>
    </button>
  );
}
