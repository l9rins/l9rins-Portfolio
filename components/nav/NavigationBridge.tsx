"use client";

import { addTransitionType, startTransition, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { HOME_SCROLL_KEY, registerNavigator } from "@/lib/navigate";
import { getLenis } from "@/components/SmoothScroll";
import { pageZoom } from "@/lib/zoom";

/**
 * Registers the app-wide navigate() and keeps scroll honest across routes:
 *  - leaving "/" remembers where you were;
 *  - coming back to "/" (without a #hash) returns you there, so the shared
 *    media can morph back into the card you clicked;
 *  - any other route starts at the top.
 * Lenis keeps its own scroll target, so it is told about every jump.
 */
export function NavigationBridge() {
  const router = useRouter();
  const pathname = usePathname();
  const prev = useRef(pathname);

  useEffect(
    () =>
      registerNavigator((href, type) => {
        if (window.location.pathname === "/") {
          try {
            sessionStorage.setItem(HOME_SCROLL_KEY, String(window.scrollY));
          } catch {}
        }
        startTransition(() => {
          if (type) addTransitionType(type);
          router.push(href, { scroll: false });
        });
      }),
    [router]
  );

  // Layout effect: runs inside the view transition's update, before the new
  // state is captured, so the morph lands where the page will actually be.
  useLayoutEffect(() => {
    // Only on a real route change (also keeps Strict Mode's double mount quiet).
    if (prev.current === pathname) return;
    prev.current = pathname;
    let y = 0;
    const hash = window.location.hash.slice(1);
    if (hash) {
      const el = document.getElementById(hash);
      if (el) y = el.getBoundingClientRect().top + window.scrollY - 72 * pageZoom();
    } else if (pathname === "/") {
      try {
        y = Number(sessionStorage.getItem(HOME_SCROLL_KEY) || 0);
      } catch {}
    }
    window.scrollTo({ top: y, behavior: "instant" });
    const lenis = getLenis();
    if (lenis) {
      // Lenis caches the old page's height; re-measure before jumping or it
      // clamps the target to the previous (shorter) page.
      lenis.resize();
      lenis.scrollTo(y, { immediate: true, force: true });
    }
  }, [pathname]);

  return null;
}
