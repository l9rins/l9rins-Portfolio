"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, Code, Award, Briefcase, TrendingUp, FileText, MessageSquareText } from "lucide-react";
import { TechMarquee } from "@/components/TechMarquee";
import { ProjectsSection } from "@/components/ProjectsSection";
import { Timeline } from "@/components/Timeline";
import { Footer } from "@/components/Footer";
import { CommandMenu } from "@/components/CommandMenu";
import { Navbar } from "@/components/Navbar";
import { WhatIBuild } from "@/components/WhatIBuild";
import { FAQ } from "@/components/FAQ";
import { DitherRule } from "@/components/ui/DitherRule";
import { Reveal } from "@/components/ui/Reveal";
import { StatsBar } from "@/components/ui/StatsCounter";
import { TestimonialMarquee } from "@/components/TestimonialMarquee";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { LocationMap } from "@/components/LocationMap";
import { HeroMeta } from "@/components/HeroMeta";
import { scrollToId } from "@/lib/scroll";
import { SITE } from "@/lib/site";
import { ASK_SHORTCUT, openAsk } from "@/lib/shortcuts";
import { AskMarkHost } from "@/components/ask/AskMarkHost";

const heroStats = [
  { value: 24, label: "Open source projects", icon: <Code className="w-3.5 h-3.5" /> },
  { value: 10, suffix: "+", label: "Certifications", icon: <Award className="w-3.5 h-3.5" /> },
  { value: 4, suffix: "+", label: "Years of experience", icon: <Briefcase className="w-3.5 h-3.5" /> },
  { value: 830, suffix: "K+", label: "Organic reach generated", icon: <TrendingUp className="w-3.5 h-3.5" /> },
];

const headline = "Cloud Security + Full-Stack Engineer";

const contentMaxWidth = "max-w-[1100px]";

// The one orchestrated page-load moment: hero tiles settle in on a 40ms stagger.
const tile = (i: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: 0.05 + i * 0.04, ease: [0.22, 1, 0.36, 1] as const },
});

export default function HomePage({ activity }: { activity: ReactNode }) {
  return (
    <div className="min-h-screen bg-black text-white relative font-body isolate">
      <Navbar />

      {/* Signal field: the one background layer. A pre-rendered, ordered-dither
          "dome" of light behind the hero. Static, 4 KB, scrolls with the page. */}
      <div className="signal-field" aria-hidden="true" />

      {/* ===== HERO ===== */}
      <section id="hero" aria-labelledby="hero-title" className="relative z-10 pt-20 md:pt-20 pb-6 md:pb-8 max-w-[1100px] mx-auto px-6 md:px-10 flex flex-col">
        <HeroMeta />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-2 auto-rows-auto">
          {/* BIO CARD */}
          <motion.div
            {...tile(0)}
            className="md:col-span-8 md:row-span-2 flex flex-col justify-between h-full min-h-[280px] md:min-h-[360px] relative rounded-xl bg-zinc-950/85 border border-white/[0.08] overflow-hidden"
          >
            {/* Dithered band: the hero card's share of the signal texture */}
            <div
              className="absolute inset-x-0 top-0 h-6 opacity-40 pointer-events-none"
              style={{ background: "url(/textures/band.png) top left / 100% 24px no-repeat", imageRendering: "pixelated" }}
              aria-hidden="true"
            />
            <div className="relative z-10 p-6 pt-8">
              <p className="inline-flex items-center gap-2 mb-5 px-2.5 py-1 rounded-full border border-white/15 text-[11px] font-medium text-zinc-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                Open to work
              </p>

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

            <div className="relative z-10 flex gap-3 mt-auto flex-wrap px-6 pb-6">
              <button
                onClick={() => scrollToId("work")}
                className="press nudge nudge-diag flex items-center gap-1.5 bg-white text-black font-semibold text-xs px-5 min-h-[44px] rounded-lg"
              >
                View work
                <ArrowDownRight className="nudge-icon w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href={SITE.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="press flex items-center gap-1.5 bg-white/5 border border-white/15 text-white font-semibold text-xs px-5 min-h-[44px] rounded-lg hover:bg-white/10 hover:border-white/25 transition-colors duration-150"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                Resume
                <span className="sr-only">(PDF, opens in a new tab)</span>
              </a>
              <button
                onClick={openAsk}
                aria-keyshortcuts={ASK_SHORTCUT}
                className="press flex items-center gap-2 text-zinc-300 hover:text-white font-semibold text-xs px-3 min-h-[44px] rounded-lg transition-colors duration-150"
              >
                <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
                Ask me anything
                <kbd className="hidden md:inline px-1.5 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[10px] text-zinc-400">
                  {ASK_SHORTCUT}
                </kbd>
              </button>
            </div>
          </motion.div>

          {/* PROFILE PHOTO */}
          <motion.div {...tile(1)} className="hidden md:flex md:col-span-4 h-full min-h-[220px] items-center justify-center rounded-xl border border-white/[0.06] overflow-hidden">
            <PhotoCarousel />
          </motion.div>

          {/* LOCATION MAP */}
          <motion.div {...tile(2)} className="md:col-span-4 h-full min-h-[120px] md:min-h-[140px]">
            <LocationMap />
          </motion.div>

          {/* TECH STACK */}
          <motion.div {...tile(3)} className="md:col-span-12">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 flex items-center gap-3 overflow-hidden">
              <TechMarquee />
              <span className="text-[11px] text-zinc-500 shrink-0 border-l border-white/[0.06] pl-3">Tech stack</span>
            </div>
          </motion.div>
        </div>

        <motion.div {...tile(4)} className="mt-2 relative rounded-xl bg-zinc-950/85 border border-white/[0.06] overflow-hidden">
          <StatsBar stats={heroStats} className="relative z-10" />
        </motion.div>
      </section>

      <DitherRule />

      <section id="services" className="relative z-10 bg-black py-14">
        <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
          <WhatIBuild />
        </Reveal>
      </section>

      <DitherRule />

      <div className="relative z-10 bg-black py-6">
        <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
          <ProjectsSection />
        </Reveal>
      </div>

      <DitherRule />

      <div className="relative z-10 bg-black py-6">
        <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
          {activity}
        </Reveal>
      </div>

      <DitherRule />

      <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
        <TestimonialMarquee />
      </Reveal>

      <DitherRule />

      <section id="about" className="relative z-10 bg-black py-6" aria-label="About">
        <Reveal className={`${contentMaxWidth} mx-auto px-6 md:px-10`}>
          <Timeline />
        </Reveal>
      </section>

      <DitherRule />

      <Reveal>
        <FAQ />
      </Reveal>

      <Footer />

      <CommandMenu />
      <AskMarkHost />
    </div>
  );
}
