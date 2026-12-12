"use client";

import { useEffect, useRef } from "react";
import { pageZoom } from "@/lib/zoom";

/**
 * Target-lock reticle. Four corner brackets trail the pointer and react to
 * what is underneath it:
 *
 *  idle    small bracket box around the pointer
 *  lock    brackets snap to the edges of a link/button/cell and follow it
 *  label   a mono caption next to the pointer ("View case", "Drag", "Play")
 *  hidden  over text fields (the native I-beam is enough) and off-window
 *
 * The native cursor is never hidden. Fine pointers only. One rAF loop that
 * runs while something is moving and sleeps once everything has settled.
 * Corners move by transform alone. Reduced motion: no trailing, instant.
 *
 * Elements opt in with:
 *  data-cursor="lock" | "hide"     force a mode
 *  data-cursor-label="View case"   caption mode
 *  data-magnetic                   leans a few px toward the pointer
 */

type Mode = "idle" | "lock" | "label" | "hidden";
type Box = { x1: number; y1: number; x2: number; y2: number };

const INTERACTIVE = 'a[href], button:not(:disabled), [role="button"], summary, label[for], select, [data-cursor="lock"]';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"], [data-cursor="hide"]';
const IDLE_HALF = 11;
const LABEL_HALF = 16;
const PAD = 5;
const MAX_LOCK_AREA = 90_000; // bigger than this and brackets would frame half the screen
const MAGNET = 0.2;
const MAGNET_MAX = 6;

export function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const corners = Array.from(root.querySelectorAll<HTMLElement>("[data-corner]"));
    const label = root.querySelector<HTMLElement>("[data-cursor-caption]")!;
    const labelText = label.querySelector<HTMLElement>("span")!;

    let px = -100;
    let py = -100;
    let mode: Mode = "hidden";
    let target: HTMLElement | null = null;
    let magnetic: HTMLElement | null = null;
    let down = false;
    let raf = 0;
    let last = 0;
    const cur: Box = { x1: -100, y1: -100, x2: -100, y2: -100 };
    const lab = { x: -100, y: -100 };
    let visible = false;
    let primed = false; // first frame jumps straight to the pointer

    const setMode = (m: Mode) => {
      if (m === mode) return;
      mode = m;
      root.dataset.mode = m;
    };

    const releaseMagnet = () => {
      if (magnetic) {
        magnetic.style.translate = "";
        magnetic = null;
      }
    };

    const resolve = (el: Element | null) => {
      if (!el || !(el instanceof Element)) {
        setMode("idle");
        target = null;
        releaseMagnet();
        return;
      }
      if (el.closest(TEXT)) {
        setMode("hidden");
        target = null;
        releaseMagnet();
        return;
      }
      const labelled = el.closest<HTMLElement>("[data-cursor-label]");
      const interactive = el.closest<HTMLElement>(INTERACTIVE);
      // A caption wins unless a smaller control sits inside the captioned area.
      if (labelled && (!interactive || labelled.contains(interactive) === false || interactive === labelled)) {
        target = labelled;
        labelText.textContent = labelled.dataset.cursorLabel || "";
        setMode("label");
        releaseMagnet();
        return;
      }
      if (interactive) {
        const r = interactive.getBoundingClientRect();
        if (r.width * r.height <= MAX_LOCK_AREA) {
          target = interactive;
          setMode("lock");
          if (magnetic !== interactive) {
            releaseMagnet();
            if (interactive.hasAttribute("data-magnetic") && !reduce.matches) magnetic = interactive;
          }
          return;
        }
      }
      target = null;
      setMode("idle");
      releaseMagnet();
    };

    const goal = (): Box => {
      if (mode === "lock" && target?.isConnected) {
        const r = target.getBoundingClientRect();
        const p = down ? PAD - 3 : PAD;
        return { x1: r.left - p, y1: r.top - p, x2: r.right + p, y2: r.bottom + p };
      }
      const h = (mode === "label" ? LABEL_HALF : IDLE_HALF) * (down ? 0.75 : 1);
      return { x1: px - h, y1: py - h, x2: px + h, y2: py + h };
    };

    // Positions are tracked in screen pixels; the overlay lives inside the
    // zoomed page, so they're written out in layout pixels (lib/zoom).
    const paint = () => {
      const [tl, tr, bl, br] = corners;
      const z = pageZoom();
      tl.style.transform = `translate3d(${cur.x1 / z}px,${cur.y1 / z}px,0)`;
      tr.style.transform = `translate3d(${cur.x2 / z}px,${cur.y1 / z}px,0)`;
      bl.style.transform = `translate3d(${cur.x1 / z}px,${cur.y2 / z}px,0)`;
      br.style.transform = `translate3d(${cur.x2 / z}px,${cur.y2 / z}px,0)`;
      label.style.transform = `translate3d(${lab.x / z}px,${lab.y / z}px,0)`;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(64, now - (last || now)) / 1000;
      last = now;
      const g = goal();
      const instant = reduce.matches || !primed;
      const k = instant ? 1 : 1 - Math.exp(-dt * (mode === "lock" ? 26 : 20));
      const kl = instant ? 1 : 1 - Math.exp(-dt * 16);
      primed = true;
      let moving = false;
      for (const key of ["x1", "y1", "x2", "y2"] as const) {
        const d = g[key] - cur[key];
        cur[key] += d * k;
        if (Math.abs(d) > 0.15) moving = true;
        else cur[key] = g[key];
      }
      const lx = px + 18;
      const ly = py + 20;
      lab.x += (lx - lab.x) * kl;
      lab.y += (ly - lab.y) * kl;
      if (Math.abs(lx - lab.x) > 0.15 || Math.abs(ly - lab.y) > 0.15) moving = true;

      if (magnetic) {
        const r = magnetic.getBoundingClientRect();
        const dx = Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, (px - (r.left + r.width / 2)) * MAGNET));
        const dy = Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, (py - (r.top + r.height / 2)) * MAGNET));
        const z = pageZoom();
        magnetic.style.translate = `${(dx / z).toFixed(2)}px ${(dy / z).toFixed(2)}px`;
      }
      // While locked, the target itself may move (magnet, scroll, layout).
      if (mode === "lock") moving = moving || magnetic !== null;
      paint();
      if (moving) wake();
      else last = 0;
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const show = (on: boolean) => {
      if (on === visible) return;
      visible = on;
      root.dataset.visible = String(on);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      show(true);
      resolve(e.target as Element);
      wake();
    };
    const onScroll = () => {
      if (!visible) return;
      resolve(document.elementFromPoint(px, py));
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      root.dataset.down = "true";
      wake();
    };
    const onUp = () => {
      down = false;
      root.dataset.down = "false";
      wake();
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        show(false);
        releaseMagnet();
      }
    };
    const onBlur = () => {
      show(false);
      releaseMagnet();
    };

    root.dataset.enabled = "true";
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseout", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseout", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("blur", onBlur);
      if (raf) cancelAnimationFrame(raf);
      releaseMagnet();
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor" data-mode="hidden" data-visible="false" aria-hidden="true">
      <div className="cursor-layer cursor-corners">
        <span data-corner="tl" className="cursor-c cursor-tl" />
        <span data-corner="tr" className="cursor-c cursor-tr" />
        <span data-corner="bl" className="cursor-c cursor-bl" />
        <span data-corner="br" className="cursor-c cursor-br" />
      </div>
      <div className="cursor-layer">
        <span data-cursor-caption className="cursor-label">
          <span />
        </span>
      </div>
    </div>
  );
}
