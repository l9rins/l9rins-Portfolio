"use client";

import { useEffect } from "react";
import { pageZoom } from "@/lib/zoom";

/**
 * One pointer listener for every .glare surface on the page: writes the
 * pointer position into --mx/--my on the card under the cursor (CSS paints
 * the highlight). Lets the cards themselves stay server components.
 */
export function GlareTracker() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".glare");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const z = pageZoom();
      el.style.setProperty("--mx", `${(e.clientX - r.left) / z}px`);
      el.style.setProperty("--my", `${(e.clientY - r.top) / z}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
