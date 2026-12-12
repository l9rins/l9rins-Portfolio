"use client";

import { useEffect, useRef } from "react";
import { pageZoom } from "@/lib/zoom";

/**
 * The hero's signal field, live.
 *
 * Same texture as the rest of the site (3px cells, 8x8 Bayer ordered dither,
 * the light dome of public/textures/signal.png), but drawn on a canvas so the
 * light can move:
 *
 *  - On load a bright dither line slides down through the field, lighting
 *    it as it passes: the same read-head as the section dividers.
 *  - On fine pointers a soft light follows the cursor on a spring, raising the
 *    dither density (and brightness) under it.
 *
 * The canvas is one pixel per cell, scaled up with image-rendering: pixelated.
 * It only draws while something is moving, and stops when the hero is off
 * screen or the tab is hidden. With reduced motion it draws the still field
 * once. The static PNG stays underneath as the no-JS / first-paint layer, so
 * nothing pops when the canvas takes over.
 */

const CELL = 3;
const ROWS = 400; // 1200px, the height of the signal field
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];

// Little-endian RGBA packed as 0xAABBGGRR: white at a given alpha.
const white = (a: number) => ((Math.round(a * 255) & 255) << 24) | 0xffffff;

export function HeroField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let cols = 0;
    let base = new Float32Array(0); // dome brightness per cell, 0..1
    let img: ImageData | null = null;
    let buf = new Uint32Array(0);
    const BASE = white(0.11); // the static layer's opacity
    const LIT = Array.from({ length: 17 }, (_, i) => white(0.11 + (i / 16) * 0.34));

    // ── state ────────────────────────────────────────────────
    const t0 = performance.now() + 140; // start just after the tiles begin to settle
    const SCAN_MS = 1900;
    let scanDone = reduce;
    // cursor light: target and spring-followed position, in cells
    const light = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, i: 0, vi: 0, ti: 0 };
    let hasPointer = false;
    let visible = true;
    let frame = 0;
    let last = 0;

    const map = new Image();
    map.src = "/textures/signal-map.png";

    const layout = () => {
      // Size to the containing field, not window.innerWidth: on phones the
      // layout viewport grows with any overflow, so sizing to it can feed
      // back on itself (canvas widens the page, page widens the canvas).
      const host = canvas.parentElement?.clientWidth || document.documentElement.clientWidth;
      cols = Math.ceil(host / CELL); // layout px wide
      canvas.width = cols;
      canvas.height = ROWS;
      canvas.style.width = `${cols * CELL}px`;
      img = ctx.createImageData(cols, ROWS);
      buf = new Uint32Array(img.data.buffer);
      base = new Float32Array(cols * ROWS);
      if (!map.complete || !map.naturalWidth) return;
      // The dome is authored for a 1920px (640-cell) field centred on the page.
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = ROWS;
      const o = off.getContext("2d");
      if (!o) return;
      o.imageSmoothingEnabled = true;
      o.imageSmoothingQuality = "high";
      o.drawImage(map, Math.round((cols - 640) / 2), 0, 640, ROWS);
      const px = o.getImageData(0, 0, cols, ROWS).data;
      for (let k = 0; k < base.length; k++) base[k] = px[k * 4] / 255;
    };

    const draw = (now: number) => {
      if (!img) return;
      const sp = reduce ? 1 : Math.min(1, Math.max(0, (now - t0) / SCAN_MS));
      // ease-in-out (sine): visibly travels down the page, no snap at either end
      const e = 0.5 - Math.cos(Math.PI * sp) / 2;
      const lineY = sp >= 1 ? ROWS + 60 : -20 + e * (ROWS + 80);
      const cx = cols / 2;
      const lr = light.i > 0.002 ? 90 : 0; // light radius, cells (~270px)
      const lx = light.x, ly = light.y, li = light.i;

      for (let y = 0; y < ROWS; y++) {
        const row = y * cols;
        const behind = lineY - y; // cells behind the moving line
        // light only behind the line (it is sliding down), none ahead of it
        const trail = sp < 1 && behind >= 0 ? Math.exp(-behind / 7) * 0.85 : 0;
        const onLine = sp < 1 && behind > -1.5 && behind < 1.5;
        const by = (y & 7) * 8;
        const dy = y - ly;
        const inLightRow = lr > 0 && Math.abs(dy) < lr;
        for (let x = 0; x < cols; x++) {
          const k = row + x;
          let b = base[k];
          let lit = 0;
          if (trail > 0.004 || onLine) {
            // bright in the middle, dissolving toward the edges (like the rule)
            const edge = 1 - Math.abs(x - cx) / cx;
            const f = edge * edge;
            lit = (onLine ? 1 : trail) * f;
            b += lit;
          }
          if (inLightRow) {
            const dx = x - lx;
            const d2 = (dx * dx + dy * dy) / (lr * lr);
            if (d2 < 1) {
              const g = (1 - d2) * (1 - d2) * li;
              // a lift, not a spotlight: never past ~45% density
              b = Math.min(Math.max(b, 0.45), b + g * 0.28);
              lit = Math.max(lit, g * 0.7);
            }
          }
          if (b * 64 > BAYER[by + (x & 7)]) buf[k] = lit > 0.02 ? LIT[Math.min(16, (lit * 16) | 0)] : BASE;
          else buf[k] = 0;
        }
      }
      ctx.putImageData(img, 0, 0);
      if (sp >= 1) scanDone = true;
    };

    const step = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      // Spring the light toward the pointer (semi-implicit Euler, k=170 c=26).
      const k = 170, c = 26;
      light.vx += (k * (light.tx - light.x) - c * light.vx) * dt;
      light.vy += (k * (light.ty - light.y) - c * light.vy) * dt;
      light.vi += (110 * (light.ti - light.i) - 22 * light.vi) * dt;
      light.x += light.vx * dt;
      light.y += light.vy * dt;
      light.i = Math.max(0, light.i + light.vi * dt);
      draw(now);
      const settled =
        Math.abs(light.tx - light.x) < 0.05 && Math.abs(light.ty - light.y) < 0.05 &&
        Math.abs(light.vx) + Math.abs(light.vy) < 0.05 && Math.abs(light.ti - light.i) < 0.002 && Math.abs(light.vi) < 0.01;
      if (visible && (!scanDone || !settled)) frame = requestAnimationFrame(step);
      else last = 0;
    };
    const kick = () => {
      if (!frame && visible && !reduce) frame = requestAnimationFrame(step);
    };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      const z = pageZoom();
      const x = (ev.clientX - r.left) / z / CELL;
      const y = (ev.clientY - r.top) / z / CELL;
      if (!hasPointer) {
        // first contact: appear where the pointer is instead of flying in
        light.x = light.tx = x;
        light.y = light.ty = y;
        hasPointer = true;
      }
      light.tx = x;
      light.ty = y;
      light.ti = y >= 0 && y < ROWS ? 1 : 0;
      kick();
    };
    const onLeave = () => {
      light.ti = 0;
      kick();
    };
    const onResize = () => {
      layout();
      if (reduce) draw(performance.now());
      else kick();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(canvas);
    const onVis = () => {
      visible = document.visibilityState === "visible";
      if (visible) kick();
    };

    const start = () => {
      layout();
      canvas.dataset.live = "true"; // hides the static PNG beneath (CSS)
      if (reduce) draw(performance.now());
      else kick();
    };
    if (map.complete && map.naturalWidth) start();
    else map.onload = start;

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    if (fine && !reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
      map.onload = null;
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-field" aria-hidden="true" />;
}
