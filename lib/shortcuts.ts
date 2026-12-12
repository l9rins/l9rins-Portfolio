/**
 * Global keyboard shortcuts.
 * Ctrl/⌘+K belongs to the command menu. "Ask Mark" uses "/" (only when the
 * user isn't typing in a field), so the two never collide.
 */
export const ASK_SHORTCUT = "/";
export const ASK_OPEN_EVENT = "ask:open";

export function openAsk() {
  window.dispatchEvent(new CustomEvent(ASK_OPEN_EVENT));
}

export function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    target.isContentEditable ||
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  );
}
