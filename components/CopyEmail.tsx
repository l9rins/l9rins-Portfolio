"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { SITE } from "@/lib/site";

/**
 * Click-to-copy email. Icon swaps Copy -> Check, the label morphs to
 * "Copied", and a polite live region announces it. Falls back to a
 * mailto: link when the Clipboard API isn't available.
 */
export function CopyEmail({ className = "", showIcon = true }: { className?: string; showIcon?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      window.dispatchEvent(new Event("mark:email-copied")); // Ask Mark's recon bit notices
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`press group inline-flex items-center gap-2 rounded-md font-mono text-zinc-400 hover:text-white transition-colors duration-150 ${className}`}
      aria-label={copied ? "Email address copied" : `Copy email address ${SITE.email}`}
    >
      {showIcon && (
        <span className="icon-swap w-3.5 h-3.5" aria-hidden="true">
          <Copy className="w-3.5 h-3.5" data-state={copied ? "out" : "in"} />
          <Check className="w-3.5 h-3.5 text-white" data-state={copied ? "in" : "out"} />
        </span>
      )}
      <span className="icon-swap text-left">
        <span data-state={copied ? "out" : "in"}>{SITE.email}</span>
        <span data-state={copied ? "in" : "out"} className="text-white">Copied to clipboard</span>
      </span>
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  );
}
