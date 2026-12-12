"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { SITE } from "@/lib/site";

/** The email, large: click copies it (with a mailto fallback), the arrow opens mail. */
export function BigEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      window.dispatchEvent(new Event("mark:email-copied"));
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  const [user, domain] = SITE.email.split("@");
  return (
    <div className="big-email">
      <button type="button" onClick={copy} className="big-email-btn press" aria-label={copied ? "Email address copied" : `Copy email address ${SITE.email}`}>
        <span className="big-email-text">
          {user}
          <wbr />
          <span className="text-zinc-400">@{domain}</span>
        </span>
        <span className="big-email-hint font-mono" aria-hidden="true">
          <span className="icon-swap w-3 h-3">
            <Copy className="w-3 h-3" data-state={copied ? "out" : "in"} />
            <Check className="w-3 h-3" data-state={copied ? "in" : "out"} />
          </span>
          {copied ? "Copied" : "Click to copy"}
        </span>
      </button>
      <a href={`mailto:${SITE.email}`} className="big-email-open press lift" aria-label="Open in your email app" data-tip="Open mail">
        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
      </a>
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </div>
  );
}
