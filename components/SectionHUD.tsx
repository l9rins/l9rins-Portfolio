"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { SECTIONS } from "@/lib/sections";
import { scrollToId } from "@/lib/scroll";

/**
 * Section baton (wide screens only): a rail of section numbers in the left
 * gutter. The section you're reading is lit and named; when the next one
 * takes over, the name rolls over to it. Each tick's fill tracks reading
 * progress through its section with a CSS view timeline (timeline-scope on
 * the page wrapper), so there is no scroll listener at all.
 */
export function SectionHUD() {
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const ids = SECTIONS.map((s) => s.id);
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        setActive(ids.find((id) => visible.get(id)) ?? "");
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const current = SECTIONS.findIndex((s) => s.id === active);

  return (
    <nav aria-label="Sections" className="hud" data-active={active ? "true" : "false"}>
      <ol>
        {SECTIONS.map((s, i) => {
          const on = s.id === active;
          return (
            <li key={s.id} data-on={on} data-past={current > i}>
              <button
                type="button"
                onClick={() => scrollToId(s.id)}
                aria-current={on ? "location" : undefined}
                aria-label={`${s.label}, section ${i + 1} of ${SECTIONS.length}`}
                className="hud-tick"
              >
                <span className="hud-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="hud-bar" style={{ "--tl": `--s-${s.id}` } as CSSProperties}>
                  <span className="hud-fill" />
                </span>
                {on && (
                  <span key={s.id} className="hud-label">
                    {s.label}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
