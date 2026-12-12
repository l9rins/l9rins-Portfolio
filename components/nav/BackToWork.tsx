"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { MouseEvent } from "react";
import { HOME_SCROLL_KEY, navigate } from "@/lib/navigate";

/**
 * "All work": back to exactly where you were on the home page if you came
 * from there (so the media can morph back into its card), otherwise to the
 * Work section.
 */
export function BackToWork() {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(HOME_SCROLL_KEY);
    } catch {}
    navigate(saved !== null ? "/" : "/#work", "nav-back");
  };
  return (
    <Link
      href="/#work"
      onClick={onClick}
      className="press back-link inline-flex items-center gap-2 min-h-[36px] pr-2 text-zinc-400 hover:text-white transition-colors duration-150"
    >
      <ArrowLeft className="back-icon w-3.5 h-3.5" aria-hidden="true" />
      All work
    </Link>
  );
}
