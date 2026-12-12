/**
 * <ViewTransition> presets. Class names map to rules in app/transitions.css;
 * the keys are the transition types navigate() adds (lib/navigate.ts).
 * React only animates a boundary inside a transition (route changes,
 * startTransition), never on a plain setState or the first page load.
 */

const perType = (prefix: string) => ({
  "nav-forward": `${prefix}-forward`,
  "nav-back": `${prefix}-back`,
  "nav-next": `${prefix}-next`,
  "nav-prev": `${prefix}-prev`,
  default: `${prefix}-fade`,
});

/** Whole-page content: the surface that moves while the chrome stays. */
export const PAGE_VT = {
  enter: perType("page-in"),
  exit: perType("page-out"),
  update: "none",
  default: "none",
} as const;

/*
 * Named elements that are NOT the one being shared (the other cards' media
 * and titles) are still captured on their own when their page leaves or
 * arrives. They must leave and arrive with the page; with no animation they
 * would hang on screen, frozen, for the whole transition.
 */
const followPage = { enter: "follow-in", exit: "follow-out" } as const;

/** Project media that morphs between its card and the case-study hero. */
export const mediaVT = (slug: string) =>
  ({ name: `media-${slug}`, share: "morph", update: "morph", ...followPage, default: "none" }) as const;

/** Project title, morphing alongside the media. */
export const titleVT = (slug: string) =>
  ({ name: `title-${slug}`, share: "morph-text", update: "morph-text", ...followPage, default: "none" }) as const;

/** A project card in the filtered grid: slides to its new place, fades in/out. */
export const cardVT = (slug: string) =>
  ({ name: `card-${slug}`, update: "morph", share: "morph", enter: "card-in", exit: "card-out", default: "none" }) as const;
