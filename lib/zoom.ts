/**
 * The page is laid out at 80% on desktop (`zoom` on :root, app/globals.css),
 * like viewing it with the browser zoomed out.
 *
 * Under CSS zoom, pointer coordinates, getBoundingClientRect() and scroll
 * offsets are in on-screen pixels, but lengths written into CSS (transforms,
 * custom properties, widths) are in layout pixels and get zoomed again. Any
 * code that turns a pointer or rect position into a CSS length divides by
 * this. Ratios (position / width) need no correction.
 */
export function pageZoom(): number {
  if (typeof document === "undefined") return 1;
  const root = document.documentElement as HTMLElement & { currentCSSZoom?: number };
  const z = root.currentCSSZoom ?? parseFloat(getComputedStyle(root).zoom || "1");
  return Number.isFinite(z) && z > 0 ? z : 1;
}
