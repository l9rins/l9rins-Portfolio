"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { SectionIndex } from "@/components/ui/SectionIndex";

/**
 * Testimonials as a stage: every voice gets the large serif treatment, one at
 * a time, with the phrase that matters underlined in the dither texture.
 *
 *  - The people sit below as tabs (index, initials, name, role). The active
 *    tab's rule fills while its quote is on stage, then the next one takes
 *    over: a layered crossfade, old words leave as new words arrive.
 *  - It only advances while the section is on screen, pauses on hover or
 *    keyboard focus, and stops for good once the visitor picks someone.
 *    Reduced motion: no auto-advance, no word motion.
 *  - The first quote keeps its scroll-linked word reveal (.fq-scrub).
 *  - The stage reserves the height of the longest quote, so switching never
 *    moves the page.
 */
interface Testimonial {
  quote: string;
  key: string; // the phrase to underline, verbatim from the quote
  name: string;
  role: string;
  initials: string;
}

const testimonials: Testimonial[] = [
  {
    quote: "Built our entire platform from scratch and shipped it ahead of schedule. Exactly the kind of engineer you want on a project with no room for error.",
    key: "shipped it ahead of schedule.",
    name: "Carlos Tiusas",
    role: "Founder, Rothman Ashbury Asset Management",
    initials: "CT",
  },
  {
    quote: "Clean, modern design with a backend that just works. Our customers noticed the difference immediately.",
    key: "a backend that just works.",
    name: "Christyl Joy Salarda",
    role: "Co-Founder, 9pm Vintage",
    initials: "CS",
  },
  {
    quote: "Fast, reliable, and every deliverable came back polished. Raised the bar for what I expect from a collaborator.",
    key: "every deliverable came back polished.",
    name: "Kevin Ray Go",
    role: "Virtual Assistant, Freelance",
    initials: "KG",
  },
  {
    quote: "Took a vague brief and turned it into something that exceeded what we even imagined. That’s rare.",
    key: "exceeded what we even imagined.",
    name: "Denielle Marie Zambrano",
    role: "Virtual Assistant, Freelance",
    initials: "DZ",
  },
  {
    quote: "A rare find — someone who speaks both engineering and business. Solves the right problem, not just the obvious one.",
    key: "speaks both engineering and business.",
    name: "Anonymous",
    role: "Founder, International Society of Equity Analysts",
    initials: "AN",
  },
];

/** Splits a quote into words, marking the ones inside the key phrase. */
function words(t: Testimonial) {
  const start = t.quote.indexOf(t.key);
  const end = start + t.key.length;
  const out: { w: string; key: boolean }[] = [];
  let pos = 0;
  for (const w of t.quote.split(" ")) {
    const at = t.quote.indexOf(w, pos);
    pos = at + w.length;
    out.push({ w, key: start >= 0 && at >= start && at < end });
  }
  return out;
}

/** Time on stage: long enough to read, at ~260 ms a word. */
const dwell = (t: Testimonial) => 2400 + t.quote.split(" ").length * 260;

function Quote({ t, state, scrub }: { t: Testimonial; state: "in" | "out" | "idle"; scrub: boolean }) {
  // Group consecutive key words into one span so the underline runs unbroken.
  const ws = words(t);
  const groups: { key: boolean; items: { w: string; i: number }[] }[] = [];
  ws.forEach(({ w, key }, i) => {
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push({ w, i });
    else groups.push({ key, items: [{ w, i }] });
  });
  const n = ws.length;
  return (
    <blockquote className={`fq-text stage-quote ${scrub ? "fq-scrub" : ""}`} data-state={state} aria-hidden={state === "in" ? undefined : true}>
      <span className="fq-mark" aria-hidden="true">&ldquo;</span>
      {groups.map((g, gi) => {
        const inner = g.items.map(({ w, i }) => (
          <span key={i} className="fq-word" style={{ "--w": i, "--n": n } as CSSProperties}>
            {w}
            {i < n - 1 ? " " : ""}
          </span>
        ));
        return g.key ? (
          <span key={gi} className="fq-key">
            {inner}
          </span>
        ) : (
          <span key={gi}>{inner}</span>
        );
      })}
      <span className="fq-mark" aria-hidden="true">&rdquo;</span>
    </blockquote>
  );
}

export function TestimonialMarquee() {
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [touched, setTouched] = useState(false); // first switch: scrub reveal ends
  const [auto, setAuto] = useState(true); // false once the visitor picks someone
  const [hold, setHold] = useState(false); // hover / focus
  const [inView, setInView] = useState(false);
  const [reduce, setReduce] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduce(mq.matches);
    set();
    mq.addEventListener("change", set);
    const el = sectionRef.current;
    if (!el) return () => mq.removeEventListener("change", set);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.45 });
    io.observe(el);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", set);
    };
  }, []);

  const activeRef = useRef(0);
  const go = useCallback((i: number) => {
    if (i === activeRef.current) return;
    setPrev(activeRef.current);
    activeRef.current = i;
    setActive(i);
    setTouched(true);
  }, []);

  // Clear the outgoing quote once its exit has played.
  useEffect(() => {
    if (prev === null) return;
    const id = setTimeout(() => setPrev(null), 700);
    return () => clearTimeout(id);
  }, [prev, active]);

  // Keep the active tab in view inside the strip (phones), without moving the page.
  useEffect(() => {
    const strip = stripRef.current, tab = tabRefs.current[active];
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    const left = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
    strip.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  const running = auto && !hold && inView && !reduce;
  const pick = (i: number) => {
    setAuto(false);
    go(i);
  };
  // Phones: swipe the quote itself, left for the next voice, right for the last.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "touch") return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    const s0 = swipe.current;
    swipe.current = null;
    if (!s0) return;
    const dx = e.clientX - s0.x, dy = e.clientY - s0.y;
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const n = testimonials.length;
    pick((active + (dx < 0 ? 1 : -1) + n) % n);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(k)) return;
    e.preventDefault();
    const n = testimonials.length;
    const next = k === "Home" ? 0 : k === "End" ? n - 1 : (active + (k === "ArrowRight" ? 1 : -1) + n) % n;
    pick(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      className="relative py-14 md:py-20"
      aria-labelledby="testimonials-title"
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false);
      }}
    >
      <div className="sec-head text-center mb-10 px-6">
        <SectionIndex id="testimonials" align="center" />
        <h2 id="testimonials-title" className="sec-title text-white mb-2">
          What people say
        </h2>
        <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed">
          Five people I&apos;ve built for, in their own words.
        </p>
      </div>

      <figure className="fq stage relative max-w-[940px] mx-auto px-6 text-center">
        {/* All quotes share one grid cell: the stage is as tall as the longest. */}
        <div
          id="testimonial-panel"
          role="tabpanel"
          aria-labelledby={`testimonial-tab-${active}`}
          aria-live={auto ? "off" : "polite"}
          className="stage-cell"
          onPointerEnter={() => setHold(true)}
          onPointerLeave={() => setHold(false)}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={() => (swipe.current = null)}
        >
          {testimonials.map((t, i) => (
            <Quote key={i} t={t} state={i === active ? "in" : i === prev ? "out" : "idle"} scrub={!touched && i === 0} />
          ))}
        </div>
      </figure>

      <div className="max-w-[1100px] mx-auto px-6 md:px-10 mt-12 md:mt-14">
        <div
          ref={stripRef}
          role="tablist"
          aria-label="Testimonials"
          className="stage-strip"
          onKeyDown={onKey}
          onPointerEnter={() => setHold(true)}
          onPointerLeave={() => setHold(false)}
          data-running={running ? "true" : "false"}
          data-auto={auto && !reduce ? "true" : "false"}
        >
          {testimonials.map((t, i) => {
            const on = i === active;
            return (
              <button
                key={t.name + i}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`testimonial-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="testimonial-panel"
                tabIndex={on ? 0 : -1}
                className="stage-tab"
                data-on={on}
                onClick={() => pick(i)}
              >
                <span className="stage-rule" aria-hidden="true">
                  <span
                    key={on ? `run-${active}` : "idle"}
                    className="stage-fill"
                    style={{ "--dwell": `${dwell(t)}ms` } as CSSProperties}
                    onAnimationEnd={() => {
                      if (on && auto) go((i + 1) % testimonials.length);
                    }}
                  />
                </span>
                <span className="stage-who">
                  <span className="stage-initials font-mono" aria-hidden="true">
                    {t.initials}
                  </span>
                  <span className="min-w-0 text-left">
                    <span className="block text-xs font-semibold text-white truncate">{t.name}</span>
                    <span className="block text-[10px] text-zinc-500 leading-snug stage-role">{t.role}</span>
                  </span>
                </span>
                <span className="stage-index font-mono" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>
        <p className="stage-hint font-mono" aria-hidden="true">
          {!auto || reduce ? (
            <>
              <span className="hint-key">← → to browse</span>
              <span className="hint-touch">Swipe the quote or tap a name</span>
            </>
          ) : running ? (
            <>
              <span className="hint-key">Auto-playing · pick a name to stay on it</span>
              <span className="hint-touch">Auto-playing · swipe or tap a name</span>
            </>
          ) : (
            "Paused while you read"
          )}
        </p>
      </div>
    </section>
  );
}
