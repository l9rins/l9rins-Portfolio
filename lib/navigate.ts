/**
 * One way to change route from anywhere (components, the command menu,
 * plain modules like lib/scroll.ts) that always runs as a React transition,
 * so <ViewTransition> boundaries animate it.
 *
 * NavigationBridge (mounted once in the root layout) registers the real
 * implementation, which has access to the App Router.
 */

/** Direction words that app/transitions.css styles. */
export type NavType = "nav-forward" | "nav-back" | "nav-next" | "nav-prev";

type Navigator = (href: string, type?: NavType) => void;

let current: Navigator | null = null;

export function registerNavigator(fn: Navigator) {
  current = fn;
  return () => {
    if (current === fn) current = null;
  };
}

export function navigate(href: string, type?: NavType) {
  if (current) current(href, type);
  else window.location.assign(href);
}

/** Keys used to bring a visitor back to the same place on the home page. */
export const HOME_SCROLL_KEY = "home:scroll";
