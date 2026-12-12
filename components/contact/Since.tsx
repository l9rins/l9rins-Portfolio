"use client";

import { useEffect, useState } from "react";

/** "2h ago" for an ISO time, worked out in the browser (so a cached page never shows a stale age). */
export function Since({ iso }: { iso: string }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
      setLabel(
        s < 90 ? "just now" : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`
      );
    };
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [iso]);
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {label ?? new Date(iso).toISOString().slice(0, 10)}
    </time>
  );
}
