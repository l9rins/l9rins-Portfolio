import { SECTIONS } from "@/lib/sections";

/**
 * What this visit looked like, for Ask Mark's recon bit: how long you've been
 * here, how far you scrolled, which sections you reached, which reels you
 * hovered, whether you copied the email or left the tab.
 *
 * Kept in memory for this page load only. Nothing is stored or sent anywhere;
 * it exists to make the point that any site can watch this much.
 */
type Session = {
  start: number;
  scrolled: number;
  lastY: number;
  clicks: number;
  away: number;
  copied: boolean;
  sections: Set<string>;
  reels: Set<string>;
};

let s: Session | null = null;
let visitNumber: number | null = null;

/** The site-wide visit count, once the footer has fetched it (for Ask Mark). */
export function setVisitNumber(n: number) {
  visitNumber = n;
}

export function startSession() {
  if (s || typeof window === "undefined") return;
  const session: Session = { start: performance.now(), scrolled: 0, lastY: window.scrollY, clicks: 0, away: 0, copied: false, sections: new Set(), reels: new Set() };
  s = session;

  let frame = 0;
  const onScroll = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const y = window.scrollY;
      session.scrolled += Math.abs(y - session.lastY);
      session.lastY = y;
      // a section counts as reached once it crosses the middle of the screen
      const mid = window.innerHeight / 2;
      for (const { id, label } of SECTIONS) {
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (r && r.top < mid && r.bottom > mid) session.sections.add(label);
      }
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointerdown", () => session.clicks++, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") session.away++;
  });
  document.addEventListener("copy", () => {
    if (/@/.test(String(document.getSelection() ?? ""))) session.copied = true;
  });
  // CopyEmail writes to the clipboard directly; it marks itself with this event.
  window.addEventListener("mark:email-copied", () => (session.copied = true));
  document.addEventListener(
    "pointerover",
    (e) => {
      const frameEl = (e.target as Element | null)?.closest?.(".media-frame");
      const title = frameEl?.querySelector(".media-cap-tl")?.textContent?.split("·").pop()?.trim();
      if (title) session.reels.add(title);
    },
    { passive: true }
  );
}

export type SessionSnapshot = {
  seconds: number;
  scrolled: number;
  clicks: number;
  away: number;
  copied: boolean;
  sections: string[];
  reels: string[];
  visitNumber: number | null;
};

export function sessionSnapshot(): SessionSnapshot | null {
  if (!s) return null;
  return {
    seconds: Math.round((performance.now() - s.start) / 1000),
    scrolled: Math.round(s.scrolled),
    clicks: s.clicks,
    away: s.away,
    copied: s.copied,
    sections: [...s.sections],
    reels: [...s.reels],
    visitNumber,
  };
}
