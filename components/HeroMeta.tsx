"use client";

import { useEffect, useRef } from "react";
import { CopyEmail } from "@/components/CopyEmail";
import { useLocalTime } from "@/lib/useLocalTime";
import { pageZoom } from "@/lib/zoom";

const TICKS = (a: number, b: number, c: number) =>
  [
    `repeating-linear-gradient(to right, rgba(255,255,255,${a}) 0 1px, transparent 1px 100px)`,
    `repeating-linear-gradient(to right, rgba(255,255,255,${b}) 0 1px, transparent 1px 50px)`,
    `repeating-linear-gradient(to right, rgba(255,255,255,${c}) 0 1px, transparent 1px 10px)`,
  ].join(",");
const TICK_SIZE = { backgroundSize: "100% 10px, 100% 6px, 100% 4px", backgroundRepeat: "no-repeat" } as const;

const LABELS = Array.from({ length: 16 }, (_, i) => i * 100); // 0 … 1500

/**
 * The strip above the hero: copyable email, a live Cebu clock, and a pixel
 * ruler whose marker follows the pointer (fine pointers on wide screens only).
 * The marker is moved with a single transform per animation frame.
 */
export function HeroMeta() {
  const time = useLocalTime("Asia/Manila");

  return (
    <div className="mb-2">
      {/* Fixed height: a late font swap can't move the hero below it. */}
      <div className="flex h-9 items-center justify-between gap-3 px-1 text-[11px] overflow-hidden">
        <CopyEmail className="min-h-[32px] -ml-1 px-1 text-[11px]" />
        <p className="font-mono text-zinc-500 tabular-nums shrink-0" aria-label={time ? `Local time in Cebu: ${time}` : undefined}>
          <span className="hidden sm:inline">Cebu </span>
          <time suppressHydrationWarning className="text-zinc-300">{time || "--:--:-- --"}</time>
        </p>
      </div>
      <PixelRuler />
    </div>
  );
}

function PixelRuler() {
  const rulerRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ruler = rulerRef.current;
    const marker = markerRef.current;
    const readout = readoutRef.current;
    if (!ruler || !marker || !readout) return;

    // Hide numbers that would be cut off at the ruler's right edge.
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      ruler.querySelectorAll<HTMLElement>("[data-tick]").forEach((el) => {
        el.style.visibility = Number(el.dataset.tick) + 28 > w ? "hidden" : "visible";
      });
    });
    ro.observe(ruler);

    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => ro.disconnect();

    let frame = 0;
    let x = -1;

    const paint = () => {
      frame = 0;
      const rect = ruler.getBoundingClientRect();
      const z = pageZoom(); // screen px -> layout px (the ruler measures layout px)
      const local = Math.round((x - rect.left) / z);
      if (local < 0 || local > rect.width / z) {
        marker.style.opacity = "0";
        ruler.dataset.lens = "off";
        return;
      }
      marker.style.opacity = "1";
      marker.style.transform = `translate3d(${local}px,0,0)`;
      ruler.style.setProperty("--rx", `${local}px`);
      ruler.dataset.lens = "on";
      readout.textContent = String(local);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      marker.style.opacity = "0";
      ruler.dataset.lens = "off";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={rulerRef}
      className="hero-ruler relative hidden md:block h-5 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* 10px ticks, 50px ticks, 100px ticks. Drawn in once on load by a
          read-head (app/hero.css); a brighter copy is lensed around the
          pointer so the scale "magnifies" where you are. */}
      <div className="ruler-ticks absolute inset-x-0 top-0 h-full" style={{ backgroundImage: TICKS(0.28, 0.16, 0.1), ...TICK_SIZE }} />
      <div className="ruler-lens absolute inset-x-0 top-0 h-full" style={{ backgroundImage: TICKS(0.9, 0.7, 0.55), ...TICK_SIZE }} />
      <span className="ruler-head" />
      {LABELS.map((n) => (
        <span
          key={n}
          data-tick={n}
          className="absolute top-[9px] font-mono text-[9px] leading-none text-zinc-600 tabular-nums"
          style={{ left: n + 3 }}
        >
          {n}
        </span>
      ))}
      <div
        ref={markerRef}
        className="absolute left-0 top-0 h-full opacity-0 will-change-transform"
        style={{ transition: "opacity 150ms ease-out" }}
      >
        <div className="h-full w-px bg-white" />
        <span
          ref={readoutRef}
          className="absolute left-1.5 top-[8px] bg-black px-1 font-mono text-[9px] leading-none text-white tabular-nums"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-white/[0.06]" />
    </div>
  );
}
