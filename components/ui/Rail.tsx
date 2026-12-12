"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * On phones, a row of cards you swipe through, one card and a peek of the
 * next, with a pager underneath that tracks where you are (01 / 04 and a
 * segmented bar you can tap). From md up it is just the grid it wraps:
 * the rail styles live behind a max-width media query, and the pager hides.
 */
export function Rail({
  children,
  className = "",
  label,
  railClass,
}: {
  children: ReactNode;
  className?: string;
  /** What is being paged, for screen readers: "Projects", "Services". */
  label: string;
  /** The grid / rail classes for the scrolling element. */
  railClass: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const count = Children.toArray(children).filter(Boolean).length;
  const [index, setIndex] = useState(0);

  const items = useCallback(() => {
    const el = ref.current;
    return el ? (Array.from(el.children) as HTMLElement[]) : [];
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const kids = items();
        if (!kids.length) return;
        // Last card can't snap to the start edge; treat "scrolled to the end" as last.
        if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) return setIndex(kids.length - 1);
        const left = el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).scrollPaddingLeft || "0");
        let best = 0;
        let bestD = Infinity;
        kids.forEach((k, i) => {
          const d = Math.abs(k.getBoundingClientRect().left - left);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        setIndex(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items]);

  const go = (i: number) => {
    const el = ref.current;
    const k = items()[i];
    if (!el || !k) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft || "0");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The rail is position: relative, so offsetLeft is measured from its start.
    el.scrollTo({ left: k.offsetLeft - pad, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className={className}>
      <div ref={ref} className={railClass}>
        {children}
      </div>
      {count > 1 && (
        <div className="rail-pager" role="group" aria-label={`${label}: ${index + 1} of ${count}`}>
          <span className="rail-count font-mono tabular-nums" aria-hidden="true">
            <span className="text-white">{String(index + 1).padStart(2, "0")}</span> / {String(count).padStart(2, "0")}
          </span>
          <span className="rail-segs">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                type="button"
                className="rail-seg"
                data-on={i === index}
                aria-label={`Show ${label.toLowerCase()} ${i + 1} of ${count}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </span>
          <span className="rail-swipe font-mono" aria-hidden="true">
            Swipe
          </span>
        </div>
      )}
    </div>
  );
}
