"use client";

import { useEffect, useState } from "react";

/**
 * "You're in Berlin, 7 hours behind me. Our workdays overlap 9–11 AM your
 * time." Worked out in the visitor's browser from their own time zone and
 * Mark's (Asia/Manila, UTC+8, no daylight saving), assuming 9 AM to 6 PM
 * workdays on both sides. Nothing is sent anywhere.
 */
const MARK_TZ = "Asia/Manila";
const MARK_OFFSET = 8; // hours from UTC, all year
const DAY = [9, 18]; // working hours, local

type Read = { place: string; diff: number; overlap: [number, number] | null; you: string; cebu: string; replyAt: string };

export function fmtHour(h: number) {
  const hh = ((Math.round(h * 2) / 2) % 24 + 24) % 24;
  const whole = Math.floor(hh);
  const min = hh % 1 ? "30" : "00";
  const ampm = whole < 12 ? "AM" : "PM";
  const h12 = whole % 12 || 12;
  return min === "00" ? `${h12} ${ampm}` : `${h12}:${min} ${ampm}`;
}

/** Pure: for a visitor at UTC+youOffset, how far Mark is ahead and where the workdays overlap (visitor's local hours). Exported for tests. */
export function overlapFor(youOffset: number): { diff: number; overlap: [number, number] | null; replyAt: number } {
  const diff = MARK_OFFSET - youOffset; // hours Mark is ahead of the visitor
  // Mark's day in the visitor's local hours, then intersect with theirs.
  const markStart = DAY[0] - diff, markEnd = DAY[1] - diff;
  let overlap: [number, number] | null = null;
  for (const shift of [-24, 0, 24]) {
    const s = Math.max(DAY[0], markStart + shift), e = Math.min(DAY[1], markEnd + shift);
    if (e - s >= 1) overlap = [s, e];
  }
  return { diff, overlap, replyAt: (((DAY[0] - diff) % 24) + 24) % 24 };
}

function read(): Read {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const place = (tz.split("/").pop() || "your city").replace(/_/g, " ");
  const { diff, overlap, replyAt } = overlapFor(-new Date().getTimezoneOffset() / 60);
  const now = new Date();
  const opts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
  return {
    place,
    diff,
    overlap,
    you: now.toLocaleTimeString([], opts),
    cebu: now.toLocaleTimeString([], { ...opts, timeZone: MARK_TZ }),
    replyAt: fmtHour(replyAt),
  };
}

export function TimeOverlap() {
  const [r, setR] = useState<Read | null>(null);
  useEffect(() => {
    const tick = () => setR(read());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const ahead = r && r.diff !== 0 ? `${Math.abs(r.diff)} hour${Math.abs(r.diff) === 1 ? "" : "s"} ${r.diff > 0 ? "behind" : "ahead of"} me` : null;

  return (
    <div className="overlap" aria-live="polite">
      <div className="overlap-clocks font-mono">
        <span>
          <span className="text-zinc-400">you</span> <time suppressHydrationWarning>{r?.you ?? "--:--"}</time>
        </span>
        <span className="overlap-bridge" aria-hidden="true" />
        <span>
          <span className="text-zinc-400">cebu</span> <time suppressHydrationWarning>{r?.cebu ?? "--:--"}</time>
        </span>
      </div>
      <p className="text-xs text-zinc-300 leading-relaxed mt-3 min-h-[2.6em]">
        {!r ? (
          " "
        ) : r.diff === 0 ? (
          <>You&apos;re on Cebu time too, so we keep the same working hours.</>
        ) : r.overlap ? (
          <>
            You&apos;re in {r.place}, {ahead}. Our workdays overlap{" "}
            <span className="text-white font-medium">
              {fmtHour(r.overlap[0])}–{fmtHour(r.overlap[1])}
            </span>{" "}
            your time.
          </>
        ) : (
          <>
            You&apos;re in {r.place}, {ahead}. Our workdays don&apos;t overlap, so I reply first thing in my morning:{" "}
            <span className="text-white font-medium">around {r.replyAt}</span> your time.
          </>
        )}
      </p>
    </div>
  );
}
