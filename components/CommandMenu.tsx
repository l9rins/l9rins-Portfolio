"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import { ASK_SHORTCUT, isTypingTarget, openAsk } from "@/lib/shortcuts";
import { useModKey } from "@/lib/usePlatform";

// The palette (cmdk + its UI) loads the first time it's opened.
const CommandPalette = dynamic(() => import("@/components/CommandPalette").then((m) => m.CommandPalette), { ssr: false });

/** Trigger button and global shortcuts: Ctrl/Cmd+K for the palette, "/" for Ask Mark. */
export function CommandMenu() {
  const [open, setOpen] = React.useState(false);
  const [opens, setOpens] = React.useState(0); // 0 = palette code not loaded yet
  const returnFocus = React.useRef<HTMLElement | null>(null);
  const mod = useModKey();

  const show = React.useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpens((n) => n + 1);
    setOpen(true);
  }, []);
  const hide = React.useCallback(() => {
    setOpen(false);
    // Give focus back to where it was before the palette opened.
    requestAnimationFrame(() => returnFocus.current?.focus?.({ preventScroll: true }));
  }, []);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (open) hide();
        else show();
        return;
      }
      if (open && e.key === "Escape") {
        e.preventDefault();
        hide();
        return;
      }
      // "/" opens Ask Mark, unless the visitor is typing somewhere.
      if (e.key === ASK_SHORTCUT && !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target)) {
        e.preventDefault();
        hide();
        openAsk();
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, show, hide]);

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="vt-chrome-cmd dz-hover enter-up press fixed bottom-6 right-6 hidden md:flex items-center gap-3 pl-4 pr-2 py-2 bg-zinc-900/70 border border-white/10 rounded-full text-xs text-zinc-400 backdrop-blur-xl hover:text-white hover:border-white/20 transition-colors duration-150 z-50"
        aria-label="Open command menu"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <span className="font-medium">Command menu</span>
        <span className="flex items-center gap-1" aria-hidden="true">
          <kbd className="bg-white/10 px-1.5 py-0.5 rounded text-zinc-300 font-mono text-[10px] min-w-[20px] text-center">{mod}</kbd>
          <kbd className="bg-white/10 px-1.5 py-0.5 rounded text-zinc-300 font-mono text-[10px] min-w-[20px] text-center">K</kbd>
        </span>
      </button>

      {opens > 0 && <CommandPalette key={opens} open={open} onClose={hide} />}
    </>
  );
}
