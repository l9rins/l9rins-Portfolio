import { getLenis } from "@/components/SmoothScroll";
import { navigate } from "@/lib/navigate";
import { pageZoom } from "@/lib/zoom";

const NAV_OFFSET = -72;

/**
 * Scroll to a section by id (or the top), through Lenis when it's active.
 * On a route that doesn't have the section (a case study), go home to it.
 */
export function scrollToId(id: string | "top") {
  const lenis = getLenis();
  if (id === "top") {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (!el) {
    if (window.location.pathname !== "/") navigate(`/#${id}`, "nav-back");
    return;
  }
  if (lenis) lenis.scrollTo(el, { offset: NAV_OFFSET * pageZoom() }); // offsets are screen px
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  // Move focus for keyboard and screen-reader users without a second scroll.
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
