"use client";

import { useEffect, useState } from "react";

/**
 * The real load time of this page in the visitor's own browser
 * (Navigation Timing: navigation start -> load event end). Nothing is sent
 * anywhere; it replaces a hard-coded "0.8s Load" claim.
 */
export function LoadTime() {
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    const read = () => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (nav && nav.loadEventEnd > 0) setMs(Math.round(nav.loadEventEnd));
    };
    if (document.readyState === "complete") {
      // loadEventEnd is filled in just after the load event finishes.
      const t = setTimeout(read, 0);
      return () => clearTimeout(t);
    }
    window.addEventListener("load", () => setTimeout(read, 0), { once: true });
  }, []);

  if (ms === null) return null;
  return (
    <span title="Measured in your browser, just now">
      Loaded in {(ms / 1000).toFixed(2)} s
    </span>
  );
}
