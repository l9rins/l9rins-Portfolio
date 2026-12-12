"use client";

import { useSyncExternalStore } from "react";

/**
 * Live clock in a fixed time zone. One shared 1s ticker for every consumer,
 * and it pauses while the tab is hidden. Returns "" during SSR so server
 * and client markup always match.
 */
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let now = 0;

function tick() {
  now = Date.now();
  listeners.forEach((l) => l());
}

function start() {
  if (timer || document.hidden) return;
  tick();
  timer = setInterval(tick, 1000);
}

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}

function onVisibility() {
  if (document.hidden) stop();
  else start();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", onVisibility);
    start();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    }
  };
}

const formatters = new Map<string, Intl.DateTimeFormat>();

export function useLocalTime(timeZone = "Asia/Manila", withSeconds = true) {
  const ms = useSyncExternalStore(subscribe, () => now, () => 0);
  if (!ms) return "";
  const key = `${timeZone}-${withSeconds}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      ...(withSeconds ? { second: "2-digit" } : {}),
      hour12: true,
      timeZone,
    });
    formatters.set(key, f);
  }
  return f.format(ms);
}
