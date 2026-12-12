"use client";

import { useEffect, useState } from "react";

/**
 * "Good evening from Cebu", in the accent serif beside the status chip.
 * Follows Mark's clock (Asia/Manila), worked out after mount so the
 * server-rendered page never disagrees with the browser.
 */
function greeting(h: number) {
  if (h >= 5 && h < 12) return "Good morning from Cebu";
  if (h >= 12 && h < 18) return "Good afternoon from Cebu";
  if (h >= 18 && h < 22) return "Good evening from Cebu";
  return "Late night in Cebu, still building";
}

export function HeroGreeting() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const h = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Manila" }).format(new Date()));
      setText(greeting(h));
    };
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return (
    <span className="hero-greeting ac" data-on={text ? "true" : "false"} aria-live="off">
      {text ?? " "}
    </span>
  );
}
