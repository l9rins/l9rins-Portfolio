"use client";

import { AnimatePresence, motion } from "framer-motion";
import * as React from "react";
import { Command } from "cmdk";
import {
  ArrowUp,
  Briefcase,
  Check,
  Code,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Linkedin,
  Mail,
  MessageSquareText,
  Search,
  User,
} from "lucide-react";
import { SITE } from "@/lib/site";
import { ASK_SHORTCUT, isTypingTarget, openAsk } from "@/lib/shortcuts";
import { backdrop, spring, surface } from "@/lib/motion";
import { scrollToId } from "@/lib/scroll";
import { getLenis } from "@/components/SmoothScroll";
import { useModKey } from "@/lib/usePlatform";

type Item = {
  label: string;
  icon: React.ReactNode;
  run: () => void | Promise<void>;
  shortcut?: string;
  keywords?: string[];
  /** Keep the menu open briefly to confirm (copy actions). */
  confirm?: string;
};

type Group = { heading: string; items: Item[] };

const copy = (text: string) => navigator.clipboard.writeText(text);

const groups: Group[] = [
  {
    heading: "Ask",
    items: [
      {
        label: "Ask Mark anything",
        icon: <MessageSquareText size={14} />,
        shortcut: ASK_SHORTCUT,
        keywords: ["ask", "question", "chat", "help"],
        run: openAsk,
      },
    ],
  },
  {
    heading: "Go to",
    items: [
      { label: "Top", icon: <ArrowUp size={14} />, keywords: ["home", "start"], run: () => scrollToId("top") },
      { label: "Services", icon: <Code size={14} />, run: () => scrollToId("services") },
      { label: "Work", icon: <Briefcase size={14} />, keywords: ["projects"], run: () => scrollToId("work") },
      { label: "GitHub activity", icon: <Github size={14} />, keywords: ["contributions", "commits", "graph"], run: () => scrollToId("activity") },
      { label: "About", icon: <User size={14} />, keywords: ["experience", "timeline"], run: () => scrollToId("about") },
      { label: "Contact", icon: <Mail size={14} />, keywords: ["hire", "email"], run: () => scrollToId("contact") },
    ],
  },
  {
    heading: "Links",
    items: [
      { label: "Resume (PDF)", icon: <FileText size={14} />, keywords: ["cv"], run: () => void window.open(SITE.resume, "_blank", "noopener") },
      { label: "GitHub", icon: <Github size={14} />, run: () => void window.open(SITE.github, "_blank", "noopener") },
      { label: "LinkedIn", icon: <Linkedin size={14} />, run: () => void window.open(SITE.linkedin, "_blank", "noopener") },
      { label: "X (Twitter)", icon: <ExternalLink size={14} />, keywords: ["twitter"], run: () => void window.open(SITE.x, "_blank", "noopener") },
    ],
  },
  {
    heading: "Actions",
    items: [
      { label: "Copy email address", icon: <Copy size={14} />, confirm: "Email copied", run: () => copy(SITE.email) },
      { label: "Copy link to this site", icon: <Copy size={14} />, confirm: "Link copied", run: () => copy(window.location.origin) },
    ],
  },
];

export function CommandMenu() {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState("");
  const [confirmed, setConfirmed] = React.useState<string | null>(null);
  const returnFocus = React.useRef<HTMLElement | null>(null);
  const mod = useModKey();

  const show = React.useCallback(() => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setConfirmed(null);
    setSelected("");
    setOpen(true);
  }, []);

  const hide = React.useCallback(() => setOpen(false), []);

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

  // Freeze page scroll while open; give focus back when closed.
  React.useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      return () => {
        lenis?.start();
        document.documentElement.style.overflow = "";
        returnFocus.current?.focus?.({ preventScroll: true });
      };
    }
  }, [open]);

  const select = async (item: Item) => {
    if (item.confirm) {
      try {
        await item.run();
        setConfirmed(item.label);
        setTimeout(hide, 700);
      } catch {
        hide();
      }
      return;
    }
    hide();
    // Let the menu start closing before scrolling or opening another surface.
    requestAnimationFrame(() => void item.run());
  };

  let index = 0;

  return (
    <>
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        onClick={show}
        className="press fixed bottom-6 right-6 hidden md:flex items-center gap-3 pl-4 pr-2 py-2 bg-zinc-900/70 border border-white/10 rounded-full text-xs text-zinc-400 backdrop-blur-xl hover:text-white hover:border-white/20 transition-colors duration-150 z-50"
        aria-label="Open command menu"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <span className="font-medium">Command menu</span>
        <span className="flex items-center gap-1" aria-hidden="true">
          <kbd className="bg-white/10 px-1.5 py-0.5 rounded text-zinc-300 font-mono text-[10px] min-w-[20px] text-center">{mod}</kbd>
          <kbd className="bg-white/10 px-1.5 py-0.5 rounded text-zinc-300 font-mono text-[10px] min-w-[20px] text-center">K</kbd>
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[999] flex items-start justify-center p-4 pt-[14vh]" role="dialog" aria-modal="true" aria-label="Command menu">
            <motion.div {...backdrop} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={hide} />
            <motion.div
              {...surface}
              style={{ transformOrigin: "top center" }}
              className="w-full max-w-lg relative bg-zinc-950/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
            >
              <Command
                label="Command menu"
                value={selected}
                onValueChange={setSelected}
                loop
                className="w-full"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    hide();
                  }
                }}
              >
                <div className="flex items-center border-b border-white/[0.06] px-4 h-14">
                  <Search className="w-4 h-4 text-zinc-500 mr-3 shrink-0" aria-hidden="true" />
                  <Command.Input
                    autoFocus
                    placeholder="Search or jump to…"
                    className="w-full h-full bg-transparent outline-none text-white placeholder:text-zinc-600 font-medium text-sm"
                  />
                  <kbd className="ml-2 px-1.5 py-0.5 rounded bg-white/5 border border-white/5 text-[10px] text-zinc-500 font-mono">Esc</kbd>
                </div>
                <Command.List className="max-h-[min(360px,55vh)] overflow-y-auto p-2 scroll-py-2" data-lenis-prevent>
                  <Command.Empty className="py-10 text-center text-sm text-zinc-500">
                    Nothing matches. Try “work”, “resume” or “email”.
                  </Command.Empty>

                  {groups.map((group) => (
                    <Command.Group
                      key={group.heading}
                      heading={group.heading}
                      className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-zinc-500"
                    >
                      {group.items.map((item) => {
                        const i = index++;
                        const isSelected = selected.toLowerCase() === item.label.toLowerCase();
                        const isConfirmed = confirmed === item.label;
                        return (
                          <Command.Item
                            key={item.label}
                            value={item.label}
                            keywords={item.keywords}
                            onSelect={() => select(item)}
                            className="rise-in relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-zinc-400 cursor-pointer data-[selected=true]:text-white"
                            style={{ "--i": i } as React.CSSProperties}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="cmd-selection"
                                className="absolute inset-0 rounded-lg bg-white/[0.08]"
                                transition={spring.slide}
                              />
                            )}
                            <span className="relative w-7 h-7 rounded-md bg-white/5 border border-white/5 flex items-center justify-center text-zinc-400">
                              <span className="icon-swap" aria-hidden="true">
                                <span data-state={isConfirmed ? "out" : "in"}>{item.icon}</span>
                                <Check size={14} className="text-white" data-state={isConfirmed ? "in" : "out"} />
                              </span>
                            </span>
                            <span className="relative font-medium">{isConfirmed ? item.confirm : item.label}</span>
                            {item.shortcut && (
                              <kbd className="relative ml-auto bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-zinc-400 font-mono text-[10px] min-w-[20px] text-center">
                                {item.shortcut}
                              </kbd>
                            )}
                          </Command.Item>
                        );
                      })}
                    </Command.Group>
                  ))}
                </Command.List>

                <div className="border-t border-white/[0.06] px-4 py-2 flex items-center gap-4 text-[11px] text-zinc-500 font-mono">
                  <span>↑↓ move</span>
                  <span>↵ open</span>
                  <span className="ml-auto">{ASK_SHORTCUT} ask</span>
                </div>
              </Command>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
