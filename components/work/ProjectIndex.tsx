"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import { archive, archiveByYear, repoUrl, type ArchiveEntry } from "@/lib/archive";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { pageZoom } from "@/lib/zoom";

/**
 * Every public project, one line each, grouped by year. On a mouse, a
 * preview card follows the cursor (spring-smoothed): the reel cover for the
 * four case studies, a dither "plate" generated from the project's name for
 * the rest. Touch screens and reduced motion get the plain list.
 */
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];

function seedOf(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
}

/** A unique dithered landscape per project, drawn once into a small canvas. */
function paintPlate(canvas: HTMLCanvasElement, name: string) {
  const W = 96, H = 60;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(W, H);
  const buf = new Uint32Array(img.data.buffer);
  const s = seedOf(name);
  const f1 = 0.05 + s * 0.08, f2 = 0.11 + ((s * 7) % 1) * 0.1, ph = s * 40;
  const cx = W * (0.25 + ((s * 13) % 1) * 0.5), cy = H * (0.25 + ((s * 29) % 1) * 0.3);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      // a horizon of hills plus a soft light, unique to the name
      const hill = H * (0.62 + 0.14 * Math.sin(x * f1 + ph) + 0.06 * Math.sin(x * f2 + ph * 2));
      const sky = Math.max(0, 1 - Math.hypot(x - cx, (y - cy) * 1.4) / (W * 0.42)) * 0.75;
      const ground = y > hill ? 0.32 + 0.4 * ((y - hill) / (H - hill)) * (0.5 + 0.5 * Math.sin(x * 0.3 + y * 0.2 + ph)) : 0;
      const v = y > hill ? ground : sky;
      buf[y * W + x] = v * 64 > BAYER[(y & 7) * 8 + (x & 7)] ? 0xffffffff : 0;
    }
  ctx.putImageData(img, 0, 0);
}

export function ProjectIndex() {
  const groups = archiveByYear();
  const previewRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState<ArchiveEntry | null>(null);
  const [enabled, setEnabled] = useState(false);
  // Phones show the newest few and a button; desktop always shows the lot (CSS).
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const set = () => setEnabled(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // Follow the pointer with a light spring; positions are written in layout px.
  useEffect(() => {
    if (!enabled) return;
    const el = previewRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, frame = 0, primed = false;
    const paint = () => {
      const z = pageZoom();
      el.style.transform = `translate3d(${x / z}px, ${y / z}px, 0) rotate(${Math.max(-6, Math.min(6, vx * 0.012))}deg)`;
    };
    const tick = () => {
      frame = 0;
      if (reduce || !primed) {
        x = tx;
        y = ty;
        vx = 0;
        primed = true;
      } else {
        vx += (tx - x) * 0.18;
        vy += (ty - y) * 0.18;
        vx *= 0.62;
        vy *= 0.62;
        x += vx;
        y += vy;
      }
      paint();
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX + 22;
      ty = e.clientY + 22;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  useEffect(() => {
    if (active && !active.cover && plateRef.current) paintPlate(plateRef.current, active.name);
  }, [active]);

  const publicCount = archive.length;
  const PHONE_SHOWN = 6;
  let n = 0;
  const numbered = groups.map((g) => ({ ...g, items: g.items.map((p) => ({ p, n: n++ })) }));

  return (
    <div className="pindex" data-open={open} onPointerLeave={() => setActive(null)}>
      <div className="pindex-head">
        <h3 className="text-sm font-semibold text-white tracking-tight">Everything else</h3>
        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-zinc-500">
          {publicCount} public repos <span className="text-zinc-700">·</span> more in private
        </p>
      </div>

      {numbered.map(({ year, items }) => (
        <section key={year} className="pindex-year" data-extra={items[0].n >= PHONE_SHOWN} aria-label={`${year} projects`}>
          <p className="pindex-yearlabel font-mono">
            <span className="text-white">{year}</span>
            <span className="pindex-count">{String(items.length).padStart(2, "0")}</span>
          </p>
          <ul>
            {items.map(({ p, n: i }) => {
              const href = p.caseStudy ? `/work/${p.caseStudy}` : repoUrl(p.repo);
              const inner = (
                <>
                  <span className="pindex-name">
                    {p.name}
                    {p.fork && <span className="pindex-tag">fork</span>}
                  </span>
                  <span className="pindex-tagline">{p.tagline}</span>
                  <span className="pindex-slot" aria-hidden="true" />
                  <span className="pindex-lang font-mono">{p.lang}</span>
                  <span className="pindex-go" aria-hidden="true">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </>
              );
              return (
                <li
                  key={p.repo}
                  className="pindex-row"
                  data-extra={i >= PHONE_SHOWN}
                  data-active={active?.repo === p.repo}
                  onPointerEnter={() => enabled && setActive(p)}
                  onFocus={() => setActive(null)}
                >
                  {p.caseStudy ? (
                    <TransitionLink href={href} type="nav-forward" className="pindex-link">
                      {inner}
                      <span className="sr-only">, case study</span>
                    </TransitionLink>
                  ) : (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="pindex-link">
                      {inner}
                      <span className="sr-only">, on GitHub (opens in a new tab)</span>
                    </a>
                  )}
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noopener noreferrer" className="pindex-live font-mono" aria-label={`${p.name}, live site (opens in a new tab)`}>
                      live
                    </a>
                  )}
                  {p.caseStudy && <span className="pindex-badge font-mono" aria-hidden="true">case study</span>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {!open && publicCount > PHONE_SHOWN && (
        <button type="button" className="pindex-more" onClick={() => setOpen(true)} aria-expanded={false}>
          Show all {publicCount}
          <span className="font-mono text-zinc-500">+{publicCount - PHONE_SHOWN}</span>
        </button>
      )}

      {/* Portalled to <body>: the sections are transformed by their scroll
          animations, which would trap a fixed-position card inside them. */}
      {enabled && createPortal(
        <div ref={previewRef} className="pindex-preview" data-on={active ? "true" : "false"} aria-hidden="true">
          <div className="pindex-preview-card">
            {active?.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={active.cover} alt="" className="pindex-preview-img" />
            ) : (
              <canvas ref={plateRef} className="pindex-preview-plate" />
            )}
            <span className="pindex-preview-name">{active?.name}</span>
            <span className="pindex-preview-meta font-mono">
              {active?.year} · {active?.lang}
            </span>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
