import type { CSSProperties } from "react";
import type { Day } from "@/lib/github";
import { GraphController } from "@/components/github/GraphController";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fmtLong = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const fmtMonth = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const countLabel = (n: number) => (n === 0 ? "No contributions" : `${n} contribution${n === 1 ? "" : "s"}`);

/**
 * The calendar grid, rendered on the server: rows are weekdays, columns are
 * weeks, as on GitHub. All interaction (tooltip, roving focus, arrow keys)
 * lives in <GraphController>, which listens once on the wrapper instead of
 * hydrating a component per cell.
 */
export function ContributionGrid({ weeks }: { weeks: (Day | null)[][] }) {
  const last = findLast(weeks);
  const months = monthLabels(weeks);

  return (
    <div className="rounded-xl border border-white/[0.07] bg-zinc-950/80 p-3 md:p-4">
      <GraphController>
        <div className="gh relative w-max" style={{ "--weeks": weeks.length } as CSSProperties}>
          <div className="gh-months" aria-hidden="true">
            {months.map((m) => (
              <span key={`${m.label}-${m.w}`} style={{ gridColumn: m.w + 2 }}>
                {m.label}
              </span>
            ))}
          </div>

          <div role="grid" aria-label="GitHub contributions over the last 12 months" aria-readonly="true" className="gh-grid">
            {WEEKDAYS.map((name, d) => (
              <div role="row" key={name} className="contents">
                <span role="rowheader" className="gh-wd" aria-label={name}>
                  {d % 2 === 1 ? name : ""}
                </span>
                {weeks.map((week, w) => {
                  const day = week[d];
                  if (!day) return <span key={w} role="gridcell" aria-hidden="true" className="gh-pad" />;
                  const date = fmtLong.format(toDate(day.date));
                  const repos = day.repos.join(", ");
                  return (
                    <span
                      key={w}
                      role="gridcell"
                      tabIndex={w === last.w && d === last.d ? 0 : -1}
                      data-w={w}
                      data-d={d}
                      data-level={day.level}
                      data-date={date}
                      data-count={countLabel(day.count)}
                      data-repos={repos || undefined}
                      aria-label={`${date}: ${countLabel(day.count)}${repos ? `. New repository: ${repos}` : ""}`}
                      className="gh-cell"
                      style={{ "--c": w } as CSSProperties}
                    >
                      {day.count > 0 && <span className="gh-n" aria-hidden="true">{day.count}</span>}
                      {day.repos.length > 0 && <Sticker />}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Tooltip shell; GraphController fills and moves it. Decorative:
              each cell's aria-label carries the same text. */}
          <div className="gh-tip" data-visible="false" aria-hidden="true">
            <p className="gh-tip-date text-white font-semibold" />
            <p className="gh-tip-count text-zinc-300" />
            <p className="gh-tip-repos text-emerald-300" />
          </div>
        </div>
      </GraphController>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-[11px] text-zinc-400" aria-hidden="true">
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

function findLast(weeks: (Day | null)[][]) {
  for (let w = weeks.length - 1; w >= 0; w--) for (let d = 6; d >= 0; d--) if (weeks[w][d]) return { w, d };
  return { w: 0, d: 0 };
}

/** A month label sits over the first week that starts in that month. */
function monthLabels(weeks: (Day | null)[][]) {
  const out: { label: string; w: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, w) => {
    const first = week.find(Boolean);
    if (!first) return;
    const date = toDate(first.date);
    const m = date.getUTCMonth();
    if (m !== lastMonth) {
      if (w < weeks.length - 2 || out.length === 0) out.push({ label: fmtMonth.format(date), w });
      lastMonth = m;
    }
  });
  if (out.length > 1 && out[1].w - out[0].w < 3) out.shift();
  return out;
}
