"use client";

import { useEffect, useState } from "react";
import { setVisitNumber } from "@/lib/ask/session";

/** "You're one of 14,203 visitors": counts this browser once per session, hides itself without a counter backend. */
export function VisitCount() {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    let counted = false;
    try {
      counted = sessionStorage.getItem("mb:counted") === "1";
    } catch {
      /* storage blocked: count as a fresh visit */
    }
    fetch("/api/visits", { method: counted ? "GET" : "POST", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { count: number | null } | null) => {
        if (!alive || !d?.count) return;
        setN(d.count);
        setVisitNumber(d.count);
        try {
          sessionStorage.setItem("mb:counted", "1");
        } catch {
          /* ignore */
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!n) return null;
  return (
    <p className="visit-pill font-mono rise-in">
      You&apos;re one of <span className="text-white tabular-nums">{n.toLocaleString("en-US")}</span> visitors
    </p>
  );
}
