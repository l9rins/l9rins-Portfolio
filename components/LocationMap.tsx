'use client';

import { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { Map, Overlay } from 'pigeon-maps';

// Use standard OSM tiles (free, no API key) with CSS filter for dark look
const osmProvider = (x: number, y: number, z: number) => {
  const s = 'abc'[Math.abs(x + y) % 3];
  return `https://${s}.tile.openstreetmap.org/${z}/${x}/${y}.png`;
};

const CEBU: [number, number] = [10.3157, 123.9065];

const FLY_START_ZOOM = 3;
const FLY_END_ZOOM = 12;
const FLY_DURATION_MS = 2500;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const noopSubscribe = () => () => {};

export function LocationMap() {
  // true only in the browser; pigeon-maps needs real layout, so skip it in SSR.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [hovered, setHovered] = useState(false);
  const [zoom, setZoom] = useState(FLY_START_ZOOM);
  const [isAnimating, setIsAnimating] = useState(true);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fly-in: effects only run in the browser, so no "mounted" flag is needed.
  // Reduced motion lands on the final zoom immediately.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = requestAnimationFrame(() => {
        setZoom(FLY_END_ZOOM);
        setIsAnimating(false);
      });
      return () => cancelAnimationFrame(id);
    }

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / FLY_DURATION_MS, 1);
      const easedProgress = easeOutCubic(progress);

      setZoom(FLY_START_ZOOM + (FLY_END_ZOOM - FLY_START_ZOOM) * easedProgress);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };

    const timeout = setTimeout(() => {
      animationRef.current = requestAnimationFrame(animate);
    }, 500);

    return () => {
      clearTimeout(timeout);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [mounted]);

  // Force pigeon-maps to recalculate tile coverage after mount.
  // Pigeon-maps measures container dimensions at mount time, but in a CSS Grid
  // the container hasn't reached its final size during the first render.
  // Dispatching resize events catches the grid settling at different stages.
  useEffect(() => {
    if (!mounted) return;

    const fireResize = () => window.dispatchEvent(new Event('resize'));
    const t1 = setTimeout(fireResize, 100);
    const t2 = setTimeout(fireResize, 300);
    const t3 = setTimeout(fireResize, 800);

    let observer: ResizeObserver | undefined;
    if (containerRef.current) {
      observer = new ResizeObserver(fireResize);
      observer.observe(containerRef.current);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      observer?.disconnect();
    };
  }, [mounted]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[110px] md:min-h-[140px] rounded-xl overflow-hidden border border-black pigeon-map-container"
      style={{ isolation: 'isolate' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Black base behind map */}
      <div className="absolute inset-0 bg-black" />

      {/* Map — OSM tiles with CSS filter for dark theme */}
      {mounted && (
        <div style={{ filter: 'invert(1) hue-rotate(200deg) brightness(0.8) contrast(1.1)', width: '100%', height: '100%' }}>
          <Map
            center={CEBU}
            zoom={zoom}
            provider={osmProvider}
            mouseEvents={!isAnimating}
            touchEvents={!isAnimating}
            attribution={false}
            animate={false}
            zoomSnap={false}
            onBoundsChanged={({ zoom: newZoom }) => {
              if (!isAnimating) setZoom(newZoom);
            }}
          >
            <Overlay anchor={CEBU} offset={[7, 7]}>
              <div className="relative pointer-events-none">
                <div className="absolute -inset-1.5 bg-blue-500/20 rounded-full animate-ping" />
                <div
                  className="w-3.5 h-3.5 rounded-full border-2 border-white"
                  style={{
                    filter: 'invert(1) hue-rotate(160deg) brightness(1.2)',
                    background: 'radial-gradient(circle at 35% 35%, #60a5fa, #3b82f6)',
                    boxShadow: '0 0 10px rgba(59,130,246,0.7), 0 0 20px rgba(59,130,246,0.3)',
                  }}
                />
              </div>
            </Overlay>
          </Map>
        </div>
      )}

      {/* Interaction blocker during fly-in */}
      {isAnimating && (
        <div className="absolute inset-0 z-[20] cursor-default" />
      )}

      {/* Cloud decoration — fades out on hover */}
      <img
        src="/cloud.webp"
        alt=""
        draggable={false}
        className="absolute -top-10 -left-10 w-44 h-auto animate-cloud blur-[1px] select-none pointer-events-none z-10 transition-opacity duration-500"
        style={{ opacity: hovered ? 0 : 0.18 }}
      />

      {/* OpenStreetMap attribution (required by the tile usage policy) */}
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-2 right-2.5 z-30 text-[8px] font-mono text-white/40 hover:text-white/80 transition-colors"
      >
        © OpenStreetMap
      </a>

      {/* Label */}
      <div className="absolute bottom-2.5 left-2.5 z-20">
        <p className="text-[8px] font-mono text-white/50 uppercase tracking-[0.15em]">Cebu, PH</p>
      </div>

      {/* Subtle vignette */}
      <div className="absolute inset-0 pointer-events-none z-20 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.3)_100%)]" />
    </div>
  );
}
