"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

interface StatsCounterProps {
    value: number;
    suffix?: string;
    prefix?: string;
    label: string;
    icon?: ReactNode;
    /** Count-up length in seconds. */
    duration?: number;
    /** Delay before counting, in seconds. */
    delay?: number;
    className?: string;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Counts up once when it scrolls into view. The digits are written straight
 * to the DOM each frame (no React renders), and an invisible copy of the
 * final value reserves the width so nothing around it shifts.
 */
export function StatsCounter({ value, suffix = "", prefix = "", label, icon, duration = 1.2, delay = 0, className = "" }: StatsCounterProps) {
    const ref = useRef<HTMLDivElement>(null);
    const numRef = useRef<HTMLSpanElement>(null);

    const format = (n: number) =>
        value >= 1000000 ? `${(n / 1000000).toFixed(1)}M`
        : value >= 1000 ? `${Math.round(n / 1000)}K`
        : value < 1 ? n.toFixed(1)
        : Math.round(n).toString();
    const finalText = format(value);

    useEffect(() => {
        const el = ref.current;
        const num = numRef.current;
        if (!el || !num) return;
        let frame = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const run = () => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                num.textContent = finalText;
                return;
            }
            timer = setTimeout(() => {
                const start = performance.now();
                const tick = (now: number) => {
                    const t = Math.min(1, (now - start) / (duration * 1000));
                    num.textContent = format(value * easeOut(t));
                    if (t < 1) frame = requestAnimationFrame(tick);
                    else el.dataset.done = "true"; // triggers the one-shot shimmer
                };
                frame = requestAnimationFrame(tick);
            }, delay * 1000);
        };

        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    io.disconnect();
                    run();
                }
            },
            { threshold: 0.3 }
        );
        io.observe(el);
        return () => {
            io.disconnect();
            if (timer) clearTimeout(timer);
            cancelAnimationFrame(frame);
        };
        // format/finalText derive from value, which is already a dependency
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, duration, delay]);

    return (
        <div ref={ref} className={`stat ${className}`}>
            <div className="relative inline-block overflow-hidden">
                <div className="grid text-3xl md:text-4xl lg:text-[44px] font-bold text-white tracking-tight tabular-nums leading-none" aria-hidden="true">
                    <span className="invisible col-start-1 row-start-1">{prefix}{finalText}{suffix}</span>
                    <span className="col-start-1 row-start-1">{prefix}<span ref={numRef}>0</span>{suffix}</span>
                </div>
                <span className="sr-only">{prefix}{finalText}{suffix}</span>
                <span className="stat-shimmer" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-1.5 text-[11px] md:text-xs text-zinc-400 mt-3 font-medium">
                {icon && <span className="text-zinc-500 shrink-0" aria-hidden="true">{icon}</span>}
                {label}
            </div>
        </div>
    );
}

interface StatItem {
    value: number;
    suffix?: string;
    prefix?: string;
    label: string;
    icon?: ReactNode;
}

/**
 * Four instruments on the hero grid: left-aligned readouts, an index in the
 * corner, and dotted (dither-step) dividers between cells rather than
 * centred numbers floating in a wide band.
 */
export function StatsBar({ stats, className = "" }: { stats: StatItem[]; className?: string }) {
    return (
        <div className={`stats-grid grid grid-cols-2 md:grid-cols-4 ${className}`}>
            {stats.map((stat, i) => (
                <div key={i} className="stats-cell tile-in relative px-5 md:px-6 py-6 md:py-7" style={{ "--i": i + 5 } as CSSProperties}>
                    <span className="absolute top-3 right-3 font-mono text-[9px] text-zinc-600 tabular-nums" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                    </span>
                    <StatsCounter
                        value={stat.value}
                        suffix={stat.suffix}
                        prefix={stat.prefix}
                        label={stat.label}
                        icon={stat.icon}
                        delay={0.4 + i * 0.04}
                    />
                </div>
            ))}
        </div>
    );
}
