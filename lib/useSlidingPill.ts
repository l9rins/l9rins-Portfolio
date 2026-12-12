"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * A highlight pill that slides between options (transitions-dev "tabs
 * sliding"), without a motion library. Mark each option with
 * data-pill-key; the pill is moved with transform + width (250ms).
 * The first placement, and any placement while hidden, is instant.
 *
 * Pass `sharedContainer` to run a second pill (e.g. a hover preview) inside
 * the same container as another one.
 */
export function useSlidingPill<T extends HTMLElement>(activeKey: string | null, sharedContainer?: RefObject<T | null>) {
  const ownContainer = useRef<T>(null);
  const containerRef = sharedContainer ?? ownContainer;
  const pillRef = useRef<HTMLSpanElement>(null);
  const shown = useRef(false);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;

    const place = (animate: boolean) => {
      const el = activeKey ? container.querySelector<HTMLElement>(`[data-pill-key="${CSS.escape(activeKey)}"]`) : null;
      if (!el) {
        pill.style.opacity = "0";
        shown.current = false;
        return;
      }
      const instant = !animate || !shown.current;
      if (instant) pill.style.transition = "none";
      pill.style.width = `${el.offsetWidth}px`;
      pill.style.height = `${el.offsetHeight}px`;
      pill.style.transform = `translate3d(${el.offsetLeft}px, ${el.offsetTop}px, 0)`;
      pill.style.opacity = "1";
      if (instant) {
        void pill.offsetWidth; // commit the jump before re-enabling transitions
        pill.style.transition = "";
      }
      shown.current = true;
    };

    place(true);
    const ro = new ResizeObserver(() => place(false));
    ro.observe(container);
    return () => ro.disconnect();
  }, [activeKey, containerRef]);

  return { containerRef: ownContainer, pillRef };
}
