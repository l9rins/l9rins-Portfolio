import { Fragment, Suspense, ViewTransition, type CSSProperties, type ReactNode } from "react";
import { Code, ShieldCheck, Gauge, Timer, FileText } from "lucide-react";
import { TechMarquee, TECH_COUNT, TECH_NAMES } from "@/components/TechMarquee";
import { ProjectsSection } from "@/components/ProjectsSection";
import { Timeline } from "@/components/Timeline";
import { Footer } from "@/components/Footer";
import { WhatIBuild } from "@/components/WhatIBuild";
import { FAQ } from "@/components/FAQ";
import { DitherRule } from "@/components/ui/DitherRule";
import { Reveal } from "@/components/ui/Reveal";
import { StatsBar } from "@/components/ui/StatsCounter";
import { TestimonialMarquee } from "@/components/TestimonialMarquee";
import { HeroPhoto, HeroMap, ViewWorkButton, AskButton } from "@/components/HeroClient";
import { HeroMeta } from "@/components/HeroMeta";
import { HeroField } from "@/components/hero/HeroField";
import { LiveStatus } from "@/components/contact/LiveStatus";
import { SectionHUD } from "@/components/SectionHUD";
import { SITE } from "@/lib/site";
import { SECTIONS, type SectionId } from "@/lib/sections";
import { PAGE_VT } from "@/lib/transitions";

const heroStats = [
  { value: 4, label: "Australian organizations secured", icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  { value: 98, suffix: "/100", label: "Lighthouse score", icon: <Gauge className="w-3.5 h-3.5" /> },
  { value: 2, suffix: " wks", label: "MVP shipped ahead of schedule", icon: <Timer className="w-3.5 h-3.5" /> },
  { value: 18, label: "Public repositories", icon: <Code className="w-3.5 h-3.5" /> },
];

const headline = "Cloud Security + Full-Stack Engineer";

const contentMaxWidth = "max-w-[1100px]";

// Below-the-fold client sections sit in <Suspense> boundaries so React
// hydrates them in separate, short tasks. Nothing above the fold is wrapped:
// a boundary there can be streamed in after first paint and shift the hero.

// The one orchestrated page-load moment: hero tiles settle in on a 40ms
// stagger. CSS-only (.tile-in) so it starts at first paint, before hydration.
const tile = (i: number) => ({ style: { "--i": i } as CSSProperties });

/**
 * A section's outer wrapper. It carries the scroll handoff (.sec: the
 * section recedes as the next one takes over) and names a view timeline
 * (--s-<id>) that the section HUD reads for its progress fill.
 */
function Sec({ id, domId, label, className = "", children }: { id: SectionId; domId?: string; label?: string; className?: string; children: ReactNode }) {
  return (
    <div
      id={domId}
      aria-label={label}
      role={label ? "region" : undefined}
      className={`sec relative z-10 ${className}`}
      style={{ viewTimelineName: `--s-${id}` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/**
 * The monitor overlay of the work-section media frames (registration marks +
 * mono captions), so the hero's side tiles read as the same family of
 * instruments. Captions run up the sides when the content fills the middle.
 */
function FeedHud({ left, right, vertical = false }: { left: string; right: string; vertical?: boolean }) {
  return (
    <div className={`media-hud feed-hud ${vertical ? "feed-hud-v" : ""}`} aria-hidden="true">
      <span className="media-reg media-reg-tl" />
      <span className="media-reg media-reg-tr" />
      <span className="media-reg media-reg-bl" />
      <span className="media-reg media-reg-br" />
      <span className="media-cap media-cap-tl">{left}</span>
      <span className={`media-cap media-cap-tr ${vertical ? "feed-hint" : ""}`}>{right}</span>
    </div>
  );
}

// Hoists the section timelines to the page so the fixed HUD can read them.
const timelineScope = SECTIONS.map((s) => `--s-${s.id}`).join(", ");

export default function HomePage({ activity }: { activity: ReactNode }) {
  return (
    <ViewTransition {...PAGE_VT}>
      <div className="min-h-view bg-black text-white relative font-body isolate" style={{ timelineScope } as CSSProperties}>
        {/* Signal field: the one background layer. An ordered-dither "dome" of
            light behind the hero (static 4 KB PNG at first paint), taken over by
            a live canvas that slides a light line through it on load and lets
            a soft light follow the cursor. Drifts at a third of scroll speed. */}
        <div className="signal-field" aria-hidden="true">
          <HeroField />
        </div>

        {/* ===== HERO ===== */}
        <section id="hero" aria-labelledby="hero-title" className="hero relative z-10 pt-20 md:pt-20 pb-6 md:pb-8 max-w-[1100px] mx-auto px-6 md:px-10 flex flex-col">
          <HeroMeta />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-2 auto-rows-auto">
            {/* BIO CARD */}
            <div
              {...tile(0)}
              className="tile-rise hero-bio md:col-span-8 md:row-span-2 flex flex-col justify-between h-full min-h-[280px] md:min-h-[360px] relative rounded-xl bg-zinc-950/85 border border-white/[0.08] overflow-hidden"
            >
              {/* The card's top edge is a dither rule: a light runs along it once
                  the load sweep reaches the card, and again whenever you arrive
                  on the card (app/hero.css). */}
              <div className="hero-rule" aria-hidden="true">
                <span className="hero-rule-tex" />
                <span className="hero-rule-head" />
              </div>
              <div className="relative z-10 p-6 pt-8">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-5">
                  {/* Phones don't get the portrait tile, so the face comes up here. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icon.png" alt="" width={36} height={36} className="hero-avatar md:hidden" />
                  <p className="status-chip inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-white/15 text-[11px] font-medium text-zinc-200">
                    <span className="status-dot w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    Open to work
                  </p>
                </div>

                <h1
                  id="hero-title"
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white"
                >
                  {headline.split(" ").map((word, i) => (
                    <Fragment key={i}>
                      {i > 0 && " "}
                      <span className="word-in" style={{ "--i": i } as CSSProperties}>
                        {word}
                      </span>
                    </Fragment>
                  ))}
                </h1>

                <p className="text-zinc-400 max-w-lg mt-4 mb-6 text-sm leading-relaxed">
                  I build things that ship, from{" "}
                  <span className="text-white font-medium underline decoration-white/30 decoration-dashed underline-offset-4">blockchain microfinance</span>{" "}
                  protocols on Stellar to AI-powered{" "}
                  <span className="text-white font-medium underline decoration-white/30 decoration-dashed underline-offset-4">cloud security</span>{" "}
                  tools on AWS. Based in Cebu, building for the world.
                </p>
              </div>

              <div className="hero-ctas relative z-10 flex gap-3 mt-auto flex-wrap px-6 pb-6">
                <ViewWorkButton />
                <a
                  href={SITE.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press dz-hover dl-host flex items-center gap-1.5 bg-white/5 border border-white/15 text-white font-semibold text-xs px-5 min-h-[44px] rounded-lg hover:bg-white/10 hover:border-white/25 transition-colors duration-150"
                >
                  <FileText className="dl-icon w-3.5 h-3.5" aria-hidden="true" />
                  Resume
                  <span className="sr-only">(PDF, opens in a new tab)</span>
                </a>
                <AskButton />
              </div>
            </div>

            {/* PROFILE PHOTO */}
            <div {...tile(1)} className="tile-in hero-side hero-feed media-host hidden md:flex md:col-span-4 h-full min-h-[220px] items-center justify-center relative rounded-xl bg-zinc-950/85 border border-white/[0.08] overflow-hidden">
              <HeroPhoto />
              <FeedHud left="Portrait" right="Drag ↔" vertical />
            </div>

            {/* LOCATION MAP */}
            {/* Desktop only: on a phone it's a small map you can't really use. */}
            <div {...tile(2)} className="tile-in hero-side hero-side-2 hero-feed media-host relative hidden md:block md:col-span-4 h-full min-h-[120px] md:min-h-[140px]" data-cursor-label="Drag the map">
              <HeroMap />
              <FeedHud left="10.3157° N · 123.9065° E" right="Cebu, PH" />
            </div>

            {/* TECH STACK */}
            {/* Opaque like the other tiles: the live field behind used to show
                straight through and wash the chips out. A mono label leads, in
                the hero's instrument voice. */}
            <div {...tile(3)} className="tile-in hero-strip md:col-span-12">
              <div className="tech-strip relative rounded-xl border border-white/[0.08] bg-zinc-950/85 py-2.5 pl-4 pr-2 flex items-center gap-3 overflow-hidden">
                <p className="shrink-0 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-zinc-400 pr-3 tech-strip-label">
                  <span className="tech-strip-dot" aria-hidden="true" />
                  Stack
                  <span className="text-zinc-600 tabular-nums">{String(TECH_COUNT).padStart(2, "0")}</span>
                </p>
                <TechMarquee />
                {/* Phones: the names, read at a glance, instead of a moving strip */}
                <p className="tech-line">{TECH_NAMES.map((n) => n.replace(/ /g, "\u00a0")).join(" · ")}</p>
              </div>
            </div>
          </div>

          <div {...tile(4)} className="tile-in hero-strip hero-strip-2 mt-2 relative rounded-xl bg-zinc-950/85 border border-white/[0.08] overflow-hidden">
            <div className="hero-rule hero-rule-stats" aria-hidden="true">
              <span className="hero-rule-tex" />
              <span className="hero-rule-head" />
            </div>
            <StatsBar stats={heroStats} className="relative z-10" />
          </div>
        </section>

        <SectionHUD />

        <DitherRule />

        <Sec id="work" className="bg-black py-6">
          <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
            <Suspense>
              <ProjectsSection />
            </Suspense>
          </Reveal>
        </Sec>

        <DitherRule />

        <Sec id="about" domId="about" label="About" className="bg-black py-6">
          <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
            <Suspense>
              <Timeline />
            </Suspense>
          </Reveal>
        </Sec>

        <DitherRule />

        <Sec id="testimonials" domId="testimonials">
          <Reveal>
            <TestimonialMarquee />
          </Reveal>
        </Sec>

        <DitherRule />

        <Sec id="services" domId="services" className="bg-black py-14">
          <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
            <WhatIBuild />
          </Reveal>
        </Sec>

        <DitherRule />

        <Sec id="activity" className="bg-black py-6">
          <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
            <Suspense>{activity}</Suspense>
          </Reveal>
        </Sec>

        <DitherRule />

        <Sec id="faq">
          <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
            <Suspense>
              <FAQ />
            </Suspense>
          </Reveal>
        </Sec>

        <Suspense>
          <Footer status={<Suspense><LiveStatus /></Suspense>} />
        </Suspense>
      </div>
    </ViewTransition>
  );
}
