"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { scrollToId } from "@/lib/scroll";
import { spring, surface } from "@/lib/motion";

// In page order, so the active pill always moves in the scroll direction.
const navLinks = [
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

/** Which section is in the middle band of the viewport. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        const current = ids.find((id) => visible.get(id));
        setActive(current ?? "");
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const ids = navLinks.map((l) => l.id);

export function Navbar() {
  const active = useActiveSection(ids);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = false;
    const onScroll = () => {
      const next = window.scrollY > 24;
      if (next !== last) {
        last = next;
        setIsScrolled(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: Esc and outside-click close it; focus moves in and back out.
  useEffect(() => {
    if (!mobileOpen) return;
    menuRef.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !toggleRef.current?.contains(t)) setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [mobileOpen]);

  const go = (id: string) => {
    setMobileOpen(false);
    scrollToId(id);
  };

  const shell = `backdrop-blur-xl border transition-colors duration-[250ms] ${
    isScrolled ? "bg-black/70 border-white/15" : "bg-black/40 border-white/10"
  }`;

  return (
    <>
      <motion.nav
        aria-label="Primary"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 hidden md:block"
      >
        <div className={`flex h-10 px-1.5 rounded-full items-center gap-0.5 ${shell}`}>
          <button
            onClick={() => scrollToId("top")}
            className="press bg-white text-black px-4 py-1.5 rounded-full text-[11px] font-bold"
            aria-label="Back to top"
          >
            MB
          </button>

          <ul className="flex items-center gap-0.5 mx-1">
            {navLinks.map((link) => {
              const isActive = active === link.id;
              return (
                <li key={link.id}>
                  <button
                    onClick={() => go(link.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`press relative px-3 py-1.5 text-[11px] font-medium rounded-full transition-colors duration-150 ${
                      isActive ? "text-black" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 bg-white rounded-full"
                        transition={spring.slide}
                      />
                    )}
                    <span className="relative">{link.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="w-px h-4 bg-white/[0.08]" aria-hidden="true" />

          <button
            onClick={() => go("contact")}
            className="press nudge flex items-center gap-1.5 px-4 py-1.5 mx-0.5 bg-white text-black text-[11px] font-bold rounded-full whitespace-nowrap"
          >
            Let&apos;s talk
            <ArrowRight className="nudge-icon w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      </motion.nav>

      {/* Mobile */}
      <div className="md:hidden fixed top-3 left-3 right-3 z-50">
        <div className={`flex items-center justify-between h-12 pl-2 pr-1 rounded-xl ${shell}`}>
          <button
            onClick={() => scrollToId("top")}
            className="press bg-white text-black px-3 py-1.5 rounded-full text-[11px] font-bold min-h-[32px]"
            aria-label="Back to top"
          >
            MB
          </button>
          <button
            ref={toggleRef}
            onClick={() => setMobileOpen((o) => !o)}
            className="press w-11 h-11 rounded-lg flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            <span className="icon-swap" aria-hidden="true">
              <Menu className="w-4 h-4" data-state={mobileOpen ? "out" : "in"} />
              <X className="w-4 h-4" data-state={mobileOpen ? "in" : "out"} />
            </span>
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              ref={menuRef}
              id="mobile-menu"
              {...surface}
              style={{ transformOrigin: "top right" }}
              className="mt-2 bg-zinc-950/95 backdrop-blur-xl border border-white/[0.08] rounded-xl p-2 shadow-2xl"
            >
              <nav aria-label="Mobile">
                <ul className="flex flex-col gap-0.5">
                  {navLinks.map((link) => (
                    <li key={link.id}>
                      <button
                        onClick={() => go(link.id)}
                        aria-current={active === link.id ? "location" : undefined}
                        className={`press w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors duration-150 ${
                          active === link.id ? "bg-white text-black" : "text-zinc-300 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
