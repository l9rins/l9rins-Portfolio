"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowDownRight, MessageSquareText } from "lucide-react";
import { scrollToId } from "@/lib/scroll";
import { ASK_OPEN_EVENT, ASK_SHORTCUT, openAsk } from "@/lib/shortcuts";
import { RollText } from "@/components/ui/RollText";

/* Small client islands for the otherwise server-rendered hero. */

// Not needed for first paint: these load after hydration in their own chunks.
const LocationMap = dynamic(() => import("@/components/LocationMap").then((m) => m.LocationMap), {
  ssr: false,
  loading: () => <div className="w-full h-full min-h-[110px] md:min-h-[140px] rounded-xl bg-zinc-900" />,
});
const PhotoCarousel = dynamic(() => import("@/components/PhotoCarousel").then((m) => m.PhotoCarousel), { ssr: false });

const mdQuery = "(min-width: 768px)";
function useIsMd() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(mdQuery);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(mdQuery).matches,
    () => false
  );
}

/** The photo stack only exists at md+, so phones never download it. */
export function HeroPhoto() {
  return useIsMd() ? <PhotoCarousel /> : null;
}

export function HeroMap() {
  return <LocationMap />;
}

export function ViewWorkButton() {
  return (
    <button
      onClick={() => scrollToId("work")}
      className="press roll-host nudge nudge-diag flex items-center gap-1.5 bg-white text-black font-semibold text-xs px-5 min-h-[44px] rounded-lg"
      data-magnetic
    >
      <RollText>View work</RollText>
      <ArrowDownRight className="nudge-icon w-4 h-4" aria-hidden="true" />
    </button>
  );
}

export function AskButton() {
  // The key cap presses itself whenever Ask opens (including from "/").
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const onOpen = () => {
      setPressed(true);
      clearTimeout(t);
      t = setTimeout(() => setPressed(false), 180);
    };
    window.addEventListener(ASK_OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener(ASK_OPEN_EVENT, onOpen);
      clearTimeout(t);
    };
  }, []);
  return (
    <button
      onClick={() => openAsk()}
      aria-keyshortcuts={ASK_SHORTCUT}
      className="press dz-hover flex items-center gap-2 text-zinc-300 hover:text-white font-semibold text-xs px-3 min-h-[44px] rounded-lg transition-colors duration-150"
    >
      <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
      Ask me anything
      <kbd data-pressed={pressed} className="kbd-key hidden md:inline px-1.5 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[11px] text-zinc-400">
        {ASK_SHORTCUT}
      </kbd>
    </button>
  );
}
