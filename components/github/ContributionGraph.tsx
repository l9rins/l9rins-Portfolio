"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { Day } from "@/lib/github";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fmtLong = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const fmtMonth = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const countLabel = (n: number) => (n === 0 ? "No contributions" : `${n} contribution${n === 1 ? "" : "s"}`);

type Pos = { w: number; d: number };

/**
 * The calendar grid. Rows are weekdays and columns are weeks, as on GitHub.
 * One cell is in the tab order at a time (roving tabindex):
 *   left/right = previous/next week, up/down = previous/next day,
 *   Home/End = first/last day, Esc = hide the tooltip.
 * The tooltip is a single element moved with transform; it appears after an
 * 80ms intent delay on hover and immediately on keyboard focus.
 */
export function ContributionGraph({ weeks }: { weeks: (Day | null)[][] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastIndex = useRef<Pos>(findLast(weeks));
  const [focusPos, setFocusPos] = useState<Pos>(() => findLast(weeks));
  const [tip, setTip] = useState<{ pos: Pos; visible: boolean } | null>(null);

  // Start scrolled to the most recent weeks on narrow screens.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  const cellEl = useCallback(
    (p: Pos) => gridRef.current?.querySelector<HTMLElement>(`[data-w="${p.w}"][data-d="${p.d}"]`) ?? null,
    []
  );

  // Place the tooltip above the cell, kept inside the scroll area.
  useEffect(() => {
    if (!tip?.visible) return;
    const cell = cellEl(tip.pos);
    const box = tipRef.current;
    const scroller = scrollRef.current;
    if (!cell || !box || !scroller) return;
    const x = cell.offsetLeft + cell.offsetWidth / 2 - box.offsetWidth / 2;
    const min = scroller.scrollLeft + 4;
    const max = scroller.scrollLeft + scroller.clientWidth - box.offsetWidth - 4;
    const left = Math.max(min, Math.min(max, x));
    // Above the cell when there's room inside the scroll area, otherwise below.
    const above = cell.offsetTop - box.offsetHeight - 8;
    const top = above >= 0 ? above : cell.offsetTop + cell.offsetHeight + 8;
    box.style.setProperty("--tx", `${left}px`);
    box.style.setProperty("--ty", `${top}px`);
  }, [tip, cellEl]);

  const show = (pos: Pos) => setTip({ pos, visible: true });
  const hide = () => setTip((t) => (t ? { ...t, visible: false } : t));

  const onEnter = (pos: Pos) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => show(pos), 80);
  };
  const onLeaveGrid = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    if (!gridRef.current?.contains(document.activeElement)) hide();
  };

  const move = (to: Pos) => {
    if (!weeks[to.w]?.[to.d]) return; // padding cell: stay put
    setFocusPos(to);
    lastIndex.current = to;
    const el = cellEl(to);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    show(to);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const { w, d } = focusPos;
    const first = findFirst(weeks);
    const last = findLast(weeks);
    const next: Record<string, Pos> = {
      ArrowLeft: { w: w - 1, d },
      ArrowRight: { w: w + 1, d },
      ArrowUp: { w, d: d - 1 },
      ArrowDown: { w, d: d + 1 },
      Home: first,
      End: last,
    };
    if (e.key === "Escape") {
      hide();
      return;
    }
    const to = next[e.key];
    if (!to) return;
    e.preventDefault();
    move(to);
  };

  const months = monthLabels(weeks);
  const tipDay = tip ? weeks[tip.pos.w]?.[tip.pos.d] : null;

  return (
    <div className="rounded-xl border border-white/[0.07] bg-zinc-950/80 p-3 md:p-4">
      <div ref={scrollRef} className="relative overflow-x-auto overscroll-x-contain pb-1" data-lenis-prevent>
        <div className="gh relative w-max" style={{ "--weeks": weeks.length } as CSSProperties} onPointerLeave={onLeaveGrid}>
          {/* Month labels */}
          <div className="gh-months" aria-hidden="true">
            {months.map((m) => (
              <span key={`${m.label}-${m.w}`} style={{ gridColumn: m.w + 2 }}>
                {m.label}
              </span>
            ))}
          </div>

          <div
            ref={gridRef}
            role="grid"
            aria-label="GitHub contributions over the last 12 months"
            aria-readonly="true"
            className="gh-grid"
            onKeyDown={onKeyDown}
            onFocus={(e) => {
              const t = e.target as HTMLElement;
              if (t.dataset.w) show({ w: Number(t.dataset.w), d: Number(t.dataset.d) });
            }}
            onBlur={(e) => {
              if (!gridRef.current?.contains(e.relatedTarget as Node)) hide();
            }}
          >
            {WEEKDAYS.map((name, d) => (
              <div role="row" key={name} className="contents">
                <span role="rowheader" className="gh-wd" aria-label={name}>
                  {d % 2 === 1 ? name : ""}
                </span>
                {weeks.map((week, w) => {
                  const day = week[d];
                  if (!day) return <span key={w} role="gridcell" aria-hidden="true" className="gh-pad" />;
                  const isFocus = focusPos.w === w && focusPos.d === d;
                  const repos = day.repos.length ? `. New repository: ${day.repos.join(", ")}` : "";
                  return (
                    <span
                      key={w}
                      role="gridcell"
                      tabIndex={isFocus ? 0 : -1}
                      data-w={w}
                      data-d={d}
                      data-level={day.level}
                      aria-label={`${fmtLong.format(toDate(day.date))}: ${countLabel(day.count)}${repos}`}
                      className="gh-cell"
                      style={{ "--c": w } as CSSProperties}
                      onPointerEnter={() => onEnter({ w, d })}
                      onClick={() => move({ w, d })}
                    >
                      {day.count > 0 && <span className="gh-n" aria-hidden="true">{day.count}</span>}
                      {day.repos.length > 0 && <Sticker />}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Tooltip (decorative; the cell's aria-label carries the same text) */}
          <div
            ref={tipRef}
            aria-hidden="true"
            className="gh-tip"
            data-visible={tip?.visible && tipDay ? "true" : "false"}
          >
            {tipDay && (
              <>
                <p className="text-white font-semibold">{fmtLong.format(toDate(tipDay.date))}</p>
                <p className="text-zinc-300">{countLabel(tipDay.count)}</p>
                {tipDay.repos.length > 0 && (
                  <p className="text-emerald-300">New repo: {tipDay.repos.join(", ")}</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-[11px] text-zinc-500" aria-hidden="true">
        <span className="flex items-center gap-1">
          Less
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="gh-swatch" data-level={l} />
          ))}
          More
        </span>
        <span className="flex items-center gap-1.5">
          <span className="relative inline-block w-3 h-3">
            <Sticker />
          </span>
          New repo
        </span>
      </div>
    </div>
  );
}

function Sticker() {
  return (
    <svg className="gh-sticker" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M5 0.5 L6.1 3.9 L9.5 5 L6.1 6.1 L5 9.5 L3.9 6.1 L0.5 5 L3.9 3.9 Z" />
    </svg>
  );
}

function findFirst(weeks: (Day | null)[][]): Pos {
  for (let w = 0; w < weeks.length; w++) for (let d = 0; d < 7; d++) if (weeks[w][d]) return { w, d };
  return { w: 0, d: 0 };
}

function findLast(weeks: (Day | null)[][]): Pos {
  for (let w = weeks.length - 1; w >= 0; w--) for (let d = 6; d >= 0; d--) if (weeks[w][d]) return { w, d };
  return { w: 0, d: 0 };
}

/** A month label sits over the first week that contains the 1st..7th. */
function monthLabels(weeks: (Day | null)[][]) {
  const out: { label: string; w: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, w) => {
    const first = week.find(Boolean);
    if (!first) return;
    const date = toDate(first.date);
    const m = date.getUTCMonth();
    if (m !== lastMonth) {
      // Skip a label that would sit on the very last column with no room.
      if (w < weeks.length - 2 || out.length === 0) out.push({ label: fmtMonth.format(date), w });
      lastMonth = m;
    }
  });
  // Drop the first label if the next one is too close (partial first month).
  if (out.length > 1 && out[1].w - out[0].w < 3) out.shift();
  return out;
}
