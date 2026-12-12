"use client";

import { installViewTransitionGuard } from "@/lib/vt-guard";

// Runs when the client bundle loads, before React starts any transition.
installViewTransitionGuard();

export function ViewTransitionGuard() {
  return null;
}
