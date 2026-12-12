"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ASK_OPEN_EVENT } from "@/lib/shortcuts";
import { startSession } from "@/lib/ask/session";

// The overlay's code only loads the first time someone opens it.
const AskMark = dynamic(() => import("@/components/ask/AskMark").then((m) => m.AskMark), { ssr: false });

export function AskMarkHost() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState<string | undefined>(undefined);
  useEffect(() => {
    startSession(); // in-memory notes on this visit, for the recon bit
    const onOpen = (e: Event) => {
      setQuestion((e as CustomEvent<{ question?: string } | undefined>).detail?.question);
      setOpen(true);
    };
    window.addEventListener(ASK_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(ASK_OPEN_EVENT, onOpen);
  }, []);
  return open ? <AskMark initialQuestion={question} onClose={() => setOpen(false)} /> : null;
}
