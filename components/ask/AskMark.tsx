"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { findAnswer, SUGGESTIONS, type Answer } from "@/lib/ask/answers";
import { buildReadout, type Line } from "@/lib/ask/readout";
import type { WhoAmI } from "@/app/api/whoami/route";
import { getLenis } from "@/components/SmoothScroll";
import { backdrop, surface } from "@/lib/motion";

type Phase = "ask" | "thinking" | "answer" | "recon" | "punchline";

const TIMING = { think: 1100, recon: 1000, line: 1250, turn: 1400, lesson: 4200, answer: 700 };

/** The lesson at the end of the recon bit: what leaked, and the fix. */
const LESSONS = [
  { what: "Your IP gives away your city.", fix: "A VPN (or iCloud Private Relay in Safari) hides it from the sites you visit." },
  {
    what: "Your graphics card, screen, browser and time zone add up to a fingerprint",
    fix: "that can follow you from site to site without a single cookie. Brave, Firefox and Safari all have fingerprinting protection built in; check that it is on.",
  },
  { what: "Most of that tracking runs in third-party scripts.", fix: "A content blocker such as uBlock Origin stops most of them before they load." },
  {
    what: "Any site can also watch what you do on it",
    fix: "(how long you stay, what you scroll past, what you hover). A private window doesn't stop that; it only forgets afterwards. Assume you're seen, and click accordingly.",
  },
];

async function whoAmI(): Promise<WhoAmI | null> {
  try {
    const res = await fetch("/api/whoami", { cache: "no-store", signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const data: WhoAmI = await res.json();
    // Locally (no Vercel headers) every field is null: treat that as no data.
    return Object.values(data).some(Boolean) ? data : null;
  } catch {
    return null;
  }
}

/**
 * Ask Mark. Questions about Mark get a real answer from lib/ask/answers.
 * Anything else gets a fake "thinking" beat, then a menacing (and very
 * specific) readout of what the visitor's browser and the edge network
 * already know about them (Vercel request headers + navigator), each line
 * with a quip about that exact value. Then the turn: it was a bit, here is
 * how to leak less. Then the punchline: search it yourself.
 * Nothing typed here is sent anywhere; only /api/whoami is called.
 */
export function AskMark({ onClose, initialQuestion }: { onClose: () => void; initialQuestion?: string }) {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<Phase>("ask");
  const [question, setQuestion] = useState("");
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [shown, setShown] = useState(0);
  const [lesson, setLesson] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);

  const seq = useRef(0);
  const skipRef = useRef(false);
  const wake = useRef<(() => void) | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const actionRef = useRef<HTMLAnchorElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const reduce = useRef(false);

  // Mount: remember focus, freeze page scroll. Unmount: undo both.
  useEffect(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, []);

  const close = useCallback(() => {
    seq.current++; // cancels any running sequence
    wake.current?.();
    setVisible(false);
  }, []);

  // Esc works wherever focus is (it can land on <body> between phases).
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  // A pause that "Skip" can cut short. Resolves false if the run was cancelled.
  const sleep = (ms: number, id: number) =>
    new Promise<boolean>((resolve) => {
      if (reduce.current || skipRef.current) return resolve(seq.current === id);
      const timer = setTimeout(done, ms);
      function done() {
        clearTimeout(timer);
        wake.current = null;
        resolve(seq.current === id);
      }
      wake.current = done;
    });

  const reset = () => {
    seq.current++;
    skipRef.current = false;
    setPhase("ask");
    setDraft("");
    setLines([]);
    setShown(0);
    setLesson(false);
    setAnswer(null);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const run = async (q: string) => {
    const id = ++seq.current;
    skipRef.current = false;
    setQuestion(q);
    setPhase("thinking");
    // The input is about to unmount: keep focus inside the dialog.
    requestAnimationFrame(() => dialogRef.current?.focus({ preventScroll: true }));
    setStatus("Thinking…");

    const real = findAnswer(q);
    if (real) {
      if (!(await sleep(TIMING.answer, id))) return;
      setAnswer(real);
      setPhase("answer");
      return;
    }

    const who = whoAmI();
    if (!(await sleep(TIMING.think, id))) return;
    setStatus("That's not about Mark. Hold still…");
    if (!(await sleep(TIMING.recon, id))) return;
    const readout = await buildReadout(await who);
    if (seq.current !== id) return;

    setLines(readout);
    setStatus("Wrong kind of question. Let's talk about you instead.");
    setPhase("recon");
    for (let i = 1; i <= readout.length; i++) {
      setShown(i);
      if (!(await sleep(TIMING.line, id))) return;
    }
    setShown(readout.length);
    if (!(await sleep(TIMING.turn, id))) return;
    setLesson(true);
    if (!(await sleep(TIMING.lesson, id))) return;
    setPhase("punchline");
  };

  // Opened with a question (from the FAQ): ask it straight away, once.
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current || !initialQuestion) return;
    asked.current = true;
    const q = initialQuestion.trim().slice(0, 200);
    if (q) {
      setDraft(q);
      void run(q);
    }
    // run is recreated each render; this must only ever fire on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Move focus to the main action once a result is on screen.
  useEffect(() => {
    if (phase === "answer" || phase === "punchline") actionRef.current?.focus();
  }, [phase]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    if (q) void run(q);
  };

  const skip = () => {
    skipRef.current = true;
    wake.current?.();
    if (phase === "recon") {
      setShown(lines.length);
      setLesson(true);
    }
  };

  // Tab stays inside the dialog.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const items = [...dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input")];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const busy = phase === "thinking" || (phase === "recon" && !lesson);

  return (
    <AnimatePresence onExitComplete={onClose}>
      {visible && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ask-title"
          tabIndex={-1}
          className="fixed inset-0 z-[1000] flex justify-center px-5 pt-[12vh] pb-8 overflow-y-auto outline-none"
          onKeyDown={onKeyDown}
        >
          <motion.div {...backdrop} className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={close} aria-hidden="true" />

          <motion.div {...surface} className="relative w-full max-w-2xl h-fit">
            <div className="flex items-center justify-between mb-8 font-mono text-[11px] text-zinc-500">
              <span>Ask Mark</span>
              <button
                type="button"
                onClick={close}
                className="press flex items-center gap-2 rounded-md px-2 min-h-[32px] hover:text-white transition-colors duration-150"
              >
                <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">Esc</kbd>
                <X className="w-4 h-4" aria-hidden="true" />
                <span className="sr-only">Close</span>
              </button>
            </div>

            {phase === "ask" ? (
              <form onSubmit={onSubmit}>
                <h2 id="ask-title" className="text-zinc-400 text-sm mb-3">
                  Ask about my work, my stack or whether I&apos;m free. <span className="text-zinc-600">Anything else, at your own risk.</span>
                </h2>
                <input
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={200}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Your question"
                  placeholder="Go on. Ask me something."
                  className="w-full bg-transparent text-2xl md:text-4xl font-semibold tracking-tight text-white placeholder:text-zinc-700 caret-white outline-none border-b border-white/10 focus:border-white/40 pb-3 transition-colors duration-150"
                />
                <div className="mt-5 flex flex-wrap gap-2" aria-label="Suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void run(s)}
                      className="press rounded-full border border-white/10 px-3 min-h-[36px] text-xs text-zinc-300 hover:text-white hover:border-white/25 transition-colors duration-150"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </form>
            ) : (
              <div>
                <h2 id="ask-title" className="sr-only">Ask Mark</h2>
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-white text-black px-4 py-2.5 text-sm font-medium mb-8 break-words">
                  {question}
                </p>

                {(phase === "thinking" || phase === "recon") && (
                  <p className={`text-lg md:text-xl font-semibold text-white mb-5 ${busy && phase === "thinking" ? "shimmer-text" : ""}`} aria-live="polite">
                    {status}
                  </p>
                )}

                {(phase === "recon" || phase === "punchline") && lines.length > 0 && (
                  <ol role="log" aria-live="polite" className="font-mono text-[13px] md:text-sm space-y-2 mb-6">
                    {lines.slice(0, shown).map((l) => (
                      <li key={l.tag} className="rise-in flex gap-3">
                        <span className="text-zinc-500 w-[78px] shrink-0">[{l.tag}]</span>
                        <span className="min-w-0">
                          <span className="block text-white break-words">{l.text}</span>
                          {l.aside && <span className="ask-aside block font-sans text-[13px] text-zinc-400 mt-0.5">{l.aside}</span>}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}

                {/* The turn: the menace was a bit. What's left is the lesson. */}
                {lesson && (
                  <div className="rise-in mb-8 max-w-[60ch] border-l border-white/15 pl-4">
                    <p className="text-white font-semibold mb-1.5">Relax. The scary part was a bit.</p>
                    <p className="text-zinc-300 text-sm leading-relaxed mb-4">
                      Nothing you typed left this page, and none of this was saved. I didn&apos;t hack anything either: every site you open
                      gets this exact list, without asking. Here&apos;s how to hand over less:
                    </p>
                    <ol className="space-y-2.5 text-sm text-zinc-300 leading-relaxed">
                      {LESSONS.map((l, i) => (
                        <li key={i} className="flex gap-3">
                          <span className="font-mono text-[11px] text-zinc-500 pt-0.5 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                          <span>
                            <span className="text-white">{l.what}</span> {l.fix}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {phase === "answer" && answer && (
                  <div className="rise-in">
                    <p className="text-lg md:text-xl text-white leading-relaxed max-w-[60ch]" aria-live="polite">
                      {answer.text}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      {answer.links?.map((l, i) => (
                        <a
                          key={l.href}
                          ref={i === 0 ? actionRef : undefined}
                          href={l.href}
                          target={l.href.startsWith("http") || l.href.endsWith(".pdf") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className={`press nudge nudge-diag inline-flex items-center gap-1.5 rounded-full px-4 min-h-[40px] text-xs font-semibold ${
                            i === 0 ? "bg-white text-black" : "border border-white/15 text-white hover:border-white/30"
                          }`}
                        >
                          {l.label}
                          <ArrowUpRight className="nudge-icon w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {phase === "punchline" && (
                  <div className="rise-in">
                    <p className="text-lg md:text-xl font-semibold text-white mb-1">As for your question…</p>
                    <p className="text-zinc-300 mb-6">I&apos;d rather not spend tokens on that. Search it yourself :)</p>
                    <a
                      ref={actionRef}
                      href={`https://www.google.com/search?q=${encodeURIComponent(question)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="press inline-flex items-center gap-2 rounded-full bg-white text-black px-4 min-h-[40px] text-xs font-semibold max-w-full"
                    >
                      <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">Search for “{question}”</span>
                    </a>
                  </div>
                )}

                <div className="mt-8 flex gap-4 text-xs">
                  {busy && (
                    <button type="button" onClick={skip} className="u-link text-zinc-400 hover:text-white">
                      Skip
                    </button>
                  )}
                  {(phase === "answer" || phase === "punchline") && (
                    <button type="button" onClick={reset} className="u-link text-zinc-400 hover:text-white">
                      Ask something else
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
