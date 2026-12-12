"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A small live "instrument" for a Services card, in the site's one texture:
 * each frame is drawn in grey at one pixel per 3px cell, then thresholded
 * through the 8x8 Bayer matrix, so it reads as the same ordered dither as the
 * hero field and the reels' covers.
 *
 *  cloud  a scan beam sweeps a policy; each line it passes locks (secured)
 *  stack  a request travels UI -> API -> DB and the response comes back up
 *  ai     an answer streams in token by token, then clears
 *  chain  blocks assemble, link, and slide along the chain
 *
 * At rest each instrument holds a still frame. Hovering (or focusing) the
 * card sets it running and, after a short dwell, crossfades to the matching
 * project's reel; on touch screens it runs while the card is mid-screen.
 * With reduced motion it stays a still frame and shows no video.
 */
export type InstrumentKind = "cloud" | "stack" | "ai" | "chain";

const CELL = 3;
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
const ON = (255 << 24) | 0xffffff; // white, opaque (little-endian ABGR)
const DIM = (Math.round(0.42 * 255) << 24) | 0xffffff;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (p: number) => 0.5 - Math.cos(Math.PI * clamp(p)) / 2;

type Ctx = CanvasRenderingContext2D;
function bar(c: Ctx, x: number, y: number, w: number, h: number, v: number) {
  c.fillStyle = `rgb(${v * 255},${v * 255},${v * 255})`;
  c.fillRect(x, y, w, h);
}
function frame(c: Ctx, x: number, y: number, w: number, h: number, v: number) {
  c.strokeStyle = `rgb(${v * 255},${v * 255},${v * 255})`;
  c.lineWidth = 1;
  c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

/* Each scene draws in cell units into a W x H grey canvas. t in seconds. */
const scenes: Record<InstrumentKind, (c: Ctx, t: number, W: number, H: number, hot: number) => void> = {
  cloud(c, t, W, H, hot) {
    const P = 4.2; // one sweep
    const p = (t % P) / P;
    const beam = -8 + ease(p / 0.82) * (W + 16);
    const fade = p > 0.86 ? 1 - (p - 0.86) / 0.14 : 1;
    // shield on the left: a solid outline with a dimmer fill and a keyhole
    const sx = Math.round(W * 0.13), sy = Math.round(H * 0.46), r = Math.round(H * 0.36);
    const inShield = (x: number, y: number) => (y < 0 ? Math.abs(x) <= r * 0.8 && y >= -r : Math.abs(x) <= r * 0.8 * (1 - (y / (r * 1.15)) ** 1.5));
    for (let y = -r; y <= Math.round(r * 1.15); y++)
      for (let x = -r; x <= r; x++) {
        if (!inShield(x, y)) continue;
        const edge = !inShield(x - 1, y) || !inShield(x + 1, y) || !inShield(x, y - 1) || !inShield(x, y + 1);
        const keyhole = Math.hypot(x, y + r * 0.15) < r * 0.16 || (Math.abs(x) <= r * 0.06 && y > -r * 0.15 && y < r * 0.32);
        bar(c, sx + x, sy + y, 1, 1, keyhole ? 0 : edge ? 0.95 : 0.2 + hot * 0.08);
      }
    // policy lines
    const x0 = Math.round(W * 0.3), rows = 6, gap = Math.floor((H - 8) / rows);
    for (let i = 0; i < rows; i++) {
      const y = 5 + i * gap;
      const w = Math.round((W - x0 - 14) * (0.45 + hash(i + 3) * 0.5));
      const passed = beam > x0 + w;
      const lit = passed ? 0.95 * fade : 0.4;
      bar(c, x0, y, w, Math.max(2, Math.round(gap * 0.38)), lit);
      // the lock square at the end of a secured line
      if (passed) frame(c, x0 + w + 3, y - 1, Math.max(4, Math.round(gap * 0.6)), Math.max(4, Math.round(gap * 0.6)), 0.9 * fade);
    }
    // the beam: a bright line with a soft wake
    for (let x = Math.floor(beam - 14); x <= beam; x++) {
      const k = 1 - (beam - x) / 14;
      if (x < 0 || x >= W) continue;
      bar(c, x, 0, 1, H, k * k * (0.5 + hot * 0.2) * fade);
    }
  },

  stack(c, t, W, H, hot) {
    const layers = 3;
    const lh = Math.max(4, Math.round(H * 0.16));
    const ys = Array.from({ length: layers }, (_, i) => Math.round(H * 0.16 + i * (H * 0.3)));
    const P = 2.8;
    const p = (t % P) / P;
    // down on the first half, back up on the second
    const down = p < 0.5;
    const q = ease(down ? p * 2 : (p - 0.5) * 2);
    const top = ys[0] - 4, bottom = ys[layers - 1] + lh + 2;
    const py = down ? top + q * (bottom - top) : bottom - q * (bottom - top);
    const px = Math.round(W * (down ? 0.38 : 0.62));
    ys.forEach((y, i) => {
      const near = Math.max(0, 1 - Math.abs(py - (y + lh / 2)) / (lh * 1.4));
      const x = Math.round(W * 0.08), w = Math.round(W * 0.84);
      frame(c, x, y, w, lh, 0.3 + near * 0.6);
      bar(c, x + 2, y + 2, Math.round((w - 4) * (0.22 + 0.2 * i)), lh - 4, 0.14 + near * 0.5 + hot * 0.06);
    });
    // wires between the layers
    for (let i = 0; i < layers - 1; i++) {
      bar(c, Math.round(W * 0.38), ys[i] + lh, 1, ys[i + 1] - ys[i] - lh, 0.22);
      bar(c, Math.round(W * 0.62), ys[i] + lh, 1, ys[i + 1] - ys[i] - lh, 0.22);
    }
    // the packet and its trail
    for (let k = 0; k < 10; k++) {
      const ty = down ? py - k * 1.4 : py + k * 1.4;
      bar(c, px - 1, Math.round(ty) - 1, 3, 3, (1 - k / 10) * (0.85 + hot * 0.15));
    }
  },

  ai(c, t, W, H, hot) {
    const lines = 5;
    const lh = Math.max(3, Math.round(H / (lines + 2.4)));
    const P = 5.4;
    const p = (t % P) / P;
    const typed = clamp(p / 0.72) * lines; // lines' worth of tokens shown
    const clear = p > 0.86 ? (p - 0.86) / 0.14 : 0;
    // faint node mesh behind
    for (let n = 0; n < 7; n++) {
      const x = Math.round(W * (0.68 + 0.28 * hash(n * 7))), y = Math.round(H * (0.12 + 0.76 * hash(n * 13)));
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + n);
      bar(c, x - 1, y - 1, 3, 3, 0.16 + pulse * 0.22 + hot * 0.1);
    }
    let caretX = 0, caretY = 0;
    for (let i = 0; i < lines; i++) {
      const y = Math.round(lh * 1.2 + i * lh * 1.25);
      let x = Math.round(W * 0.07);
      const limit = W * (i === lines - 1 ? 0.42 : 0.62);
      let k = 0;
      while (x < limit) {
        const ww = 3 + Math.round(hash(i * 31 + k) * 10);
        const shown = typed - i - k / 8;
        if (shown <= 0) break;
        const v = clear > 0 && i < clear * lines ? 0 : 1;
        bar(c, x, y + 1, Math.min(ww, Math.round(limit - x)), Math.max(2, Math.round(lh * 0.5)), v);
        x += ww + 2;
        caretX = x;
        caretY = y;
        k++;
      }
    }
    if (Math.floor(t * 2.2) % 2 === 0 && clear === 0) bar(c, caretX, caretY - 1, 2, lh, 0.95);
  },

  chain(c, t, W, H, hot) {
    const size = Math.round(H * 0.42);
    const gap = Math.round(size * 0.7);
    const step = size + gap;
    const P = 2.4; // one block per cycle
    const p = (t % P) / P;
    const shift = ease(clamp((p - 0.6) / 0.4)) * step;
    const y = Math.round((H - size) / 2);
    const xNew = W - size - Math.round(W * 0.06);
    for (let i = 0; i < 8; i++) {
      const x = Math.round(xNew - i * step - shift);
      if (x + size < 0) break;
      const isNew = i === 0;
      const fill = isNew ? ease(clamp(p / 0.45)) : 1;
      frame(c, x, y, size, size, 0.55 + hot * 0.2);
      // fill rises from the bottom in the new block
      const fh = Math.round((size - 4) * fill);
      bar(c, x + 2, y + size - 2 - fh, size - 4, fh, isNew ? 0.4 + 0.3 * fill : 0.28 + 0.12 * hash(i));
      // the link to the previous block draws once the new one is full
      const link = isNew ? ease(clamp((p - 0.42) / 0.18)) : 1;
      if (i < 7) bar(c, x - gap, y + Math.round(size / 2), Math.round(gap * link), 1, 0.6);
    }
  },
};

export function Instrument({ kind, reel, at = 3, label }: { kind: InstrumentKind; reel?: string; at?: number; label: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showReel, setShowReel] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const out = canvas.getContext("2d");
    const src = document.createElement("canvas");
    const g = src.getContext("2d", { willReadFrequently: true });
    if (!out || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const host = wrap.closest<HTMLElement>("[data-instrument-host]") ?? wrap;

    let W = 0, H = 0, img: ImageData | null = null, buf = new Uint32Array(0);
    // One moving thing at a time: on a mouse the instrument runs only while its
    // card is hovered or focused; on touch, while the card sits mid-screen.
    const touch = window.matchMedia("(hover: none)").matches;
    let visible = false, engaged = false, frameId = 0, last = 0, t = 1.2, hot = 0, hotTarget = 0, dwell: ReturnType<typeof setTimeout> | undefined;

    const layout = () => {
      W = Math.max(8, Math.round(wrap.offsetWidth / CELL));
      H = Math.max(8, Math.round(wrap.offsetHeight / CELL));
      canvas.width = src.width = W;
      canvas.height = src.height = H;
      img = out.createImageData(W, H);
      buf = new Uint32Array(img.data.buffer);
    };
    const draw = () => {
      if (!img) return;
      g.fillStyle = "#000";
      g.fillRect(0, 0, W, H);
      // the bottom band is left clear for the caption
      scenes[kind](g, t, W, Math.max(8, H - 8), hot);
      const px = g.getImageData(0, 0, W, H).data;
      for (let y = 0; y < H; y++) {
        const by = (y & 7) * 8;
        for (let x = 0; x < W; x++) {
          const k = y * W + x;
          const v = px[k * 4] / 255;
          buf[k] = v * 64 > BAYER[by + (x & 7)] ? (v > 0.55 ? ON : DIM) : 0;
        }
      }
      out.putImageData(img, 0, 0);
    };
    const loop = (now: number) => {
      frameId = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 30);
      if (now - last >= 1000 / 30 || !last) {
        last = now;
        hot += (hotTarget - hot) * Math.min(1, dt * 8);
        t += dt * (1 + hot * 0.7);
        draw();
      }
      const settling = Math.abs(hotTarget - hot) > 0.01;
      if (visible && (engaged || settling)) frameId = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!frameId && visible && engaged && !reduce) {
        last = 0;
        frameId = requestAnimationFrame(loop);
      }
    };

    layout();
    draw();
    const ro = new ResizeObserver(() => {
      layout();
      draw();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && document.visibilityState === "visible";
      if (visible) start();
    });
    io.observe(wrap);
    // touch: "engaged" while the card crosses the middle band of the screen
    const mid = touch
      ? new IntersectionObserver(([e]) => {
          engaged = e.isIntersecting;
          if (engaged) start();
        }, { rootMargin: "-35% 0px -35% 0px" })
      : null;
    mid?.observe(wrap);

    const enter = () => {
      hotTarget = 1;
      engaged = true;
      start();
      if (reduce || !reel) return;
      clearTimeout(dwell);
      dwell = setTimeout(() => {
        const v = videoRef.current;
        if (!v) return;
        v.preload = "auto";
        if (v.currentTime < at || v.currentTime > at + 6) v.currentTime = at;
        v.play().then(() => setShowReel(true)).catch(() => {});
      }, 380);
    };
    const leave = () => {
      hotTarget = 0;
      if (!touch) engaged = false;
      clearTimeout(dwell);
      setShowReel(false);
      videoRef.current?.pause();
    };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", enter);
    host.addEventListener("focusout", leave);
    return () => {
      ro.disconnect();
      io.disconnect();
      mid?.disconnect();
      if (frameId) cancelAnimationFrame(frameId);
      clearTimeout(dwell);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", enter);
      host.removeEventListener("focusout", leave);
    };
  }, [kind, reel, at]);

  return (
    <div ref={wrapRef} className="instrument" data-reel={showReel} role="img" aria-label={label}>
      <canvas ref={canvasRef} className="instrument-canvas" aria-hidden="true" />
      {reel && (
        <video ref={videoRef} src={reel} muted playsInline loop preload="none" aria-hidden="true" tabIndex={-1} className="instrument-reel" />
      )}
      <span className="media-reg media-reg-tl" aria-hidden="true" />
      <span className="media-reg media-reg-tr" aria-hidden="true" />
      <span className="media-reg media-reg-bl" aria-hidden="true" />
      <span className="media-reg media-reg-br" aria-hidden="true" />
    </div>
  );
}
