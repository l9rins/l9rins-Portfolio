/**
 * React's <ViewTransition> quietly ignores the error Chrome throws when a
 * view transition is cut short because the tab went into the background,
 * but it matches the exact message "Transition was aborted because of
 * invalid state". Newer Chrome appends a reason (". Document hidden"), so
 * React no longer recognises it and reports a "Recoverable InvalidStateError".
 *
 * This wraps document.startViewTransition and rewrites only that error back
 * to the wording React expects. Every other error, and every successful
 * transition, passes through untouched.
 */
const KNOWN = "Transition was aborted because of invalid state";

export function normalizeVTError(error: unknown): unknown {
  if (
    error instanceof Error &&
    error.name === "InvalidStateError" &&
    error.message !== KNOWN &&
    error.message.startsWith(KNOWN)
  ) {
    return typeof DOMException === "function"
      ? new DOMException(KNOWN, "InvalidStateError")
      : Object.assign(new Error(KNOWN), { name: "InvalidStateError" });
  }
  return error;
}

type Start = (arg?: unknown) => object;
const PROMISES = new Set(["ready", "finished", "updateCallbackDone"]);

export function installViewTransitionGuard(doc: Document | undefined = globalThis.document) {
  const d = doc as unknown as { startViewTransition?: Start; __vtGuard?: true } | undefined;
  if (!d || typeof d.startViewTransition !== "function" || d.__vtGuard) return;
  const original = d.startViewTransition.bind(d);
  d.__vtGuard = true;
  d.startViewTransition = (arg?: unknown) => {
    const t = original(arg) as Record<string, unknown>;
    const cache = new Map<string, Promise<unknown>>();
    return new Proxy(t, {
      get(target, key) {
        const value = Reflect.get(target, key, target);
        if (typeof key === "string" && PROMISES.has(key) && value instanceof Promise) {
          if (!cache.has(key)) {
            cache.set(key, value.catch((e: unknown) => { throw normalizeVTError(e); }));
          }
          return cache.get(key);
        }
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
  };
}
