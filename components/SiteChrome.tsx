import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { CommandMenu } from "@/components/CommandMenu";
import { AskMarkHost } from "@/components/ask/AskMarkHost";
import { GlareTracker } from "@/components/GlareTracker";
import { Cursor } from "@/components/cursor/Cursor";
import { NavigationBridge } from "@/components/nav/NavigationBridge";
import { ViewTransitionGuard } from "@/components/nav/ViewTransitionGuard";
import { PhoneDock } from "@/components/nav/PhoneDock";

/**
 * Everything that persists across routes. Mounted once in the root layout,
 * outside the pages' <ViewTransition> boundaries, so the nav, the cursor and
 * the command menu stay put while page content transitions underneath.
 */
export function SiteChrome() {
  return (
    <>
      <ViewTransitionGuard />
      <Navbar />
      {/* Dithered scan band that sweeps the screen during page changes
          (app/dither.css). Off-screen and invisible otherwise. */}
      <div className="vt-veil" aria-hidden="true" />
      <Suspense>
        <NavigationBridge />
        <CommandMenu />
        <AskMarkHost />
        <GlareTracker />
        <Cursor />
        <PhoneDock />
      </Suspense>
    </>
  );
}
