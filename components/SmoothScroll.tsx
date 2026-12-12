'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

/** The active Lenis instance (null with reduced motion or before mount). */
export function getLenis() {
    return lenisInstance;
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        // Reduced motion: keep native scrolling, no smoothing at all.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const lenis = new Lenis({
            duration: 0.8,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            touchMultiplier: 1.5,
            // No anchors option: in-page jumps go through lib/scroll.ts, and
            // cross-route "/#id" links are handled by NavigationBridge.
        });
        lenisInstance = lenis;

        let rafId: number;
        function raf(time: number) {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        }
        rafId = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisInstance = null;
        };
    }, []);

    return <>{children}</>;
}
