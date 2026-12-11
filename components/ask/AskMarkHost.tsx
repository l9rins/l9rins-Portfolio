"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ASK_OPEN_EVENT } from "@/lib/shortcuts";

// The overlay's code only loads the first time someone opens it.
const AskMark = dynamic(() => import("@/components/ask/AskMark").then((m) => m.AskMark), { ssr: false });

export function AskMarkHost() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(ASK_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(ASK_OPEN_EVENT, onOpen);
  }, []);
  return open ? <AskMark onClose={() => setOpen(false)} /> : null;
}
