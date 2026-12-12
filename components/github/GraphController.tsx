"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { pageZoom } from "@/lib/zoom";

/**
 * Interaction layer for the server-rendered contribution grid. One set of
 * delegated listeners on the scroll wrapper handles everything:
 *   hover (80ms intent delay) and click/tap show the tooltip;
 *   roving tabindex: arrows move by day (up/down) and week (left/right),
 *   Home/End jump to the first/last day, Esc hides the tooltip.
 * The tooltip lives outside the horizontal scroller (so it is never clipped
 * by it and never makes it scroll vertically). It is placed above the cell
 * in the wrapper's coordinates, and below only when the viewport has no room
 * above. Moved with transform.
 */
export function GraphController({ children }: { children: ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollRef.current;
    const wrap = wrapRef.current;
    if (!scroller || !wrap) return;
    const tip = wrap.querySelector<HTMLElement>(".gh-tip");
    const grid = scroller.querySelector<HTMLElement>(".gh-grid");
    if (!tip || !grid) return;
    const tipDate = tip.querySelector<HTMLElement>(".gh-tip-date")!;
    const tipCount = tip.querySelector<HTMLElement>(".gh-tip-count")!;
    const tipRepos = tip.querySelector<HTMLElement>(".gh-tip-repos")!;

    // Start scrolled to the most recent weeks on narrow screens.
    scroller.scrollLeft = scroller.scrollWidth;

    let hoverTimer: ReturnType<typeof setTimeout> | undefined;
    const cellAt = (w: number, d: number) => grid.querySelector<HTMLElement>(`.gh-cell[data-w="${w}"][data-d="${d}"]`);
    const cells = () => grid.querySelectorAll<HTMLElement>(".gh-cell");
    // DOM order is weekday-major; sort by (week, day) for "first"/"last" day.
    const byDate = () =>
      [...cells()].sort((a, b) => Number(a.dataset.w) - Number(b.dataset.w) || Number(a.dataset.d) - Number(b.dataset.d));

    const show = (cell: HTMLElement) => {
      tipDate.textContent = cell.dataset.date ?? "";
      tipCount.textContent = cell.dataset.count ?? "";
      tipRepos.textContent = cell.dataset.repos ? `New repo: ${cell.dataset.repos}` : "";
      tipRepos.hidden = !cell.dataset.repos;
      // rects are screen pixels; the tooltip is positioned in layout pixels
      const z = pageZoom();
      const wr = wrap.getBoundingClientRect();
      const cr = cell.getBoundingClientRect();
      const x = (cr.left - wr.left + cr.width / 2) / z - tip.offsetWidth / 2;
      const left = Math.max(0, Math.min(wrap.clientWidth - tip.offsetWidth, x));
      const roomAbove = cr.top - (tip.offsetHeight + 10) * z > 72 * z; // clear of the fixed nav
      const top = roomAbove ? (cr.top - wr.top) / z - tip.offsetHeight - 8 : (cr.bottom - wr.top) / z + 8;
      tip.style.setProperty("--tx", `${left}px`);
      tip.style.setProperty("--ty", `${top}px`);
      tip.dataset.visible = "true";
    };
    const hide = () => {
      tip.dataset.visible = "false";
    };

    const focusCell = (cell: HTMLElement) => {
      cells().forEach((c) => (c.tabIndex = -1));
      cell.tabIndex = 0;
      cell.focus({ preventScroll: true });
      cell.scrollIntoView({ block: "nearest", inline: "nearest" });
      show(cell);
    };

    const onOver = (e: PointerEvent) => {
      const cell = (e.target as Element).closest<HTMLElement>(".gh-cell");
      if (!cell) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => show(cell), 80);
    };
    const onLeave = () => {
      clearTimeout(hoverTimer);
      if (!grid.contains(document.activeElement)) hide();
    };
    const onClick = (e: MouseEvent) => {
      const cell = (e.target as Element).closest<HTMLElement>(".gh-cell");
      if (cell) focusCell(cell);
    };
    const onFocusIn = (e: FocusEvent) => {
      const cell = (e.target as Element).closest<HTMLElement>(".gh-cell");
      if (cell) show(cell);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!grid.contains(e.relatedTarget as Node)) hide();
    };
    const onKey = (e: KeyboardEvent) => {
      const cell = (e.target as Element).closest<HTMLElement>(".gh-cell");
      if (!cell) return;
      if (e.key === "Escape") {
        hide();
        return;
      }
      const w = Number(cell.dataset.w);
      const d = Number(cell.dataset.d);
      let next: HTMLElement | null = null;
      if (e.key === "ArrowLeft") next = cellAt(w - 1, d);
      else if (e.key === "ArrowRight") next = cellAt(w + 1, d);
      else if (e.key === "ArrowUp") next = cellAt(w, d - 1);
      else if (e.key === "ArrowDown") next = cellAt(w, d + 1);
      else if (e.key === "Home") next = byDate()[0] ?? null;
      else if (e.key === "End") next = byDate().at(-1) ?? null;
      else return;
      e.preventDefault();
      if (next) focusCell(next);
    };
    const onScroll = () => {
      if (!grid.contains(document.activeElement)) hide();
      else {
        const focused = document.activeElement as HTMLElement;
        if (focused.classList.contains("gh-cell")) show(focused);
      }
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    grid.addEventListener("pointerover", onOver);
    grid.addEventListener("pointerleave", onLeave);
    grid.addEventListener("click", onClick);
    grid.addEventListener("focusin", onFocusIn);
    grid.addEventListener("focusout", onFocusOut);
    grid.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(hoverTimer);
      scroller.removeEventListener("scroll", onScroll);
      grid.removeEventListener("pointerover", onOver);
      grid.removeEventListener("pointerleave", onLeave);
      grid.removeEventListener("click", onClick);
      grid.removeEventListener("focusin", onFocusIn);
      grid.removeEventListener("focusout", onFocusOut);
      grid.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <div ref={scrollRef} className="gh-scroll relative overflow-x-auto overflow-y-hidden overscroll-x-contain py-1" data-lenis-prevent>
        {children}
      </div>
      {/* Tooltip shell; filled and moved above. Decorative: each cell's
          aria-label carries the same text. */}
      <div className="gh-tip" data-visible="false" aria-hidden="true">
        <p className="gh-tip-date text-white font-semibold" />
        <p className="gh-tip-count text-zinc-300" />
        <p className="gh-tip-repos text-emerald-300" />
      </div>
    </div>
  );
}
