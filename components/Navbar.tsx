"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { scrollToId } from "@/lib/scroll";
import { navigate } from "@/lib/navigate";
import { useSlidingPill } from "@/lib/useSlidingPill";
import { RollText } from "@/components/ui/RollText";
import { sectionIndex, type SectionId } from "@/lib/sections";

// In page order, so the active pill always moves in the scroll direction.
const navLinks = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];

/** Which section is in the middle band of the viewport (home page only). */
function useActiveSection(ids: string[], pathname: string) {
  const [homeActive, setHomeActive] = useState("");
  useEffect(() => {
    if (pathname !== "/") return;
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        const current = ids.find((id) => visible.get(id));
        setHomeActive(current ?? "");
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids, pathname]);
  if (pathname === "/") return homeActive;
  // A case study belongs to "Work".
  return pathname.startsWith("/work/") ? "work" : "";
}

const ids = navLinks.map((l) => l.id);

/**
 * Lives in the root layout, so it stays on screen (and keeps its state)
 * through route transitions: the one piece of chrome that never re-renders
 * the page under you. A hairline under the pill fills with scroll progress.
 */
export function Navbar() {
  const pathname = usePathname();
  const active = useActiveSection(ids, pathname);
  const [hovered, setHovered] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { containerRef: linksRef, pillRef } = useSlidingPill<HTMLUListElement>(active || null);
  // Hover preview: a faint pill that slides under whatever you point at.
  const { pillRef: ghostRef } = useSlidingPill<HTMLUListElement>(hovered && hovered !== active ? hovered : null, linksRef);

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
  // The monogram is "home": top of the page here, the home page elsewhere.
  const home = () => {
    setMobileOpen(false);
    if (pathname === "/") scrollToId("top");
    else navigate("/", "nav-back");
  };

  const shell = `backdrop-blur-xl border transition-colors duration-[250ms] ${
    isScrolled ? "bg-black/70 border-white/15" : "bg-black/40 border-white/10"
  }`;

  return (
    <>
      <nav aria-label="Primary" className="vt-chrome-nav fixed top-4 left-1/2 -translate-x-1/2 z-50 hidden md:block">
        <div className={`enter-down relative flex h-10 px-1.5 rounded-full items-center gap-0.5 overflow-hidden ${shell}`}>
          <button
            onClick={home}
            className="press bg-white text-black px-4 py-1.5 rounded-full text-[11px] font-bold"
            aria-label={pathname === "/" ? "Back to top" : "Home"}
            data-magnetic
          >
            MB
          </button>

          <ul ref={linksRef} className="relative flex items-center gap-0.5 mx-1" onPointerLeave={() => setHovered(null)}>
            <span ref={ghostRef} className="pill bg-white/[0.08] rounded-full" aria-hidden="true" />
            <span ref={pillRef} className="pill bg-white rounded-full" aria-hidden="true" />
            {navLinks.map((link) => {
              const isActive = active === link.id;
              return (
                <li key={link.id}>
                  <button
                    onClick={() => go(link.id)}
                    onPointerEnter={() => setHovered(link.id)}
                    onFocus={() => setHovered(link.id)}
                    onBlur={() => setHovered(null)}
                    data-pill-key={link.id}
                    aria-current={isActive ? "location" : undefined}
                    className={`press relative px-3 py-1.5 text-[11px] font-medium rounded-full transition-colors duration-150 ${
                      isActive ? "text-black" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <span className="relative">{link.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="w-px h-4 bg-white/[0.08]" aria-hidden="true" />

          <button
            onClick={() => go("contact")}
            className="press roll-host nudge flex items-center gap-1.5 px-4 py-1.5 mx-0.5 bg-white text-black text-[11px] font-bold rounded-full whitespace-nowrap"
            data-magnetic
          >
            <RollText>Let&apos;s talk</RollText>
            <ArrowRight className="nudge-icon w-3 h-3" aria-hidden="true" />
          </button>

          {/* Page progress: a hairline along the bottom edge (CSS scroll timeline). */}
          <span className="scroll-progress" aria-hidden="true" />
        </div>
      </nav>

      {/* Mobile */}
      <div className="vt-chrome-nav-m md:hidden fixed top-3 left-3 right-3 z-50">
        <div className={`relative flex items-center justify-between h-12 pl-2 pr-1 rounded-xl overflow-hidden ${shell}`}>
          <button
            onClick={home}
            className="press bg-white text-black px-3 py-1.5 rounded-full text-[11px] font-bold min-h-[32px]"
            aria-label={pathname === "/" ? "Back to top" : "Home"}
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
          <span className="scroll-progress" aria-hidden="true" />
        </div>

        <div
          ref={menuRef}
          id="mobile-menu"
          data-open={mobileOpen}
          inert={!mobileOpen}
          className="pop-surface mt-2 bg-zinc-950/95 backdrop-blur-xl border border-white/[0.08] rounded-xl p-2 shadow-2xl"
        >
          <nav aria-label="Mobile">
            <ul className="flex flex-col gap-0.5">
              {navLinks.map((link, i) => (
                <li key={link.id} className="menu-item" style={{ "--i": i } as React.CSSProperties}>
                  <button
                    onClick={() => go(link.id)}
                    aria-current={active === link.id ? "location" : undefined}
                    className={`press w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors duration-150 flex items-center justify-between ${
                      active === link.id ? "bg-white text-black" : "text-zinc-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {link.label}
                    <span className="font-mono text-[11px] opacity-50" aria-hidden="true">{sectionIndex(link.id as SectionId).n}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}
