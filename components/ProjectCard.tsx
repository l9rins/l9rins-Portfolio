"use client";

import { ViewTransition } from "react";
import { ArrowRight, Github } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProjectMedia } from "@/components/media/ProjectMedia";
import { TransitionLink } from "@/components/nav/TransitionLink";
import { RollText } from "@/components/ui/RollText";
import type { Project } from "@/lib/projects";
import { titleVT } from "@/lib/transitions";

/**
 * Project tile. The media frame and the title are shared elements: clicking
 * either opens the case study, and they morph into its hero and heading.
 * Cursor-aware glare (CSS vars), a 2px lift on hover.
 */
export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const href = `/work/${project.slug}`;

  const media = (
    <TransitionLink
      href={href}
      type="nav-forward"
      className="absolute inset-0 block rounded-[inherit] focus-visible:outline-none"
      data-cursor-label="View case"
      tabIndex={-1}
      aria-hidden="true"
    >
      <ProjectMedia
        project={project}
        variant={featured ? "featured" : "card"}
        sizes={featured ? "(max-width: 768px) 100vw, 550px" : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 360px"}
      />
    </TransitionLink>
  );

  const title = (
    <TransitionLink href={href} type="nav-forward" className="title-link">
      <ViewTransition {...titleVT(project.slug)}>
        <span className="inline-block">{project.title}</span>
      </ViewTransition>
    </TransitionLink>
  );

  const actions = (
    <div className="flex gap-2">
      <TransitionLink
        href={href}
        type="nav-forward"
        className="press roll-host nudge inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full bg-white text-black text-xs font-semibold"
        data-magnetic
      >
        <RollText>Case study</RollText>
        <ArrowRight className="nudge-icon w-3.5 h-3.5" aria-hidden="true" />
        <span className="sr-only">: {project.title}</span>
      </TransitionLink>
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="press dz-hover icon-pop inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full border border-white/15 text-white text-xs font-medium hover:border-white/30 transition-colors duration-150"
        >
          <Github className="w-3.5 h-3.5" aria-hidden="true" />
          Source
          <span className="sr-only">: {project.title} on GitHub (opens in a new tab)</span>
        </a>
      )}
    </div>
  );

  const stats = project.stats && (
    <dl className="grid grid-cols-3 gap-3 py-3 border-y border-white/[0.06]">
      {project.stats.map((s) => (
        <div key={s.label}>
          <dt className="text-[11px] text-zinc-500">{s.label}</dt>
          <dd className="text-sm font-semibold text-white">{s.value}</dd>
        </div>
      ))}
    </dl>
  );

  if (featured) {
    return (
      <article className="glare lift media-host project-card group relative grid md:grid-cols-[1.15fr_1fr] rounded-3xl overflow-hidden border border-white/10 hover:border-white/20 focus-within:border-white/25 bg-zinc-950 p-2 md:p-2.5 gap-2">
        <div className="relative aspect-video md:aspect-auto md:min-h-[400px]">{media}</div>
        <div className="relative z-[2] p-5 md:p-8 flex flex-col gap-6 justify-between">
          <div>
            <p className="text-xs text-zinc-500 mb-3 font-mono">Featured</p>
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-3">{title}</h3>
            <p className="text-zinc-400 text-sm md:text-[15px] leading-relaxed mb-5 max-w-[52ch]">{project.description}</p>
            <ul className="chip-row flex flex-wrap gap-1.5 mb-6" aria-label="Built with">
              {project.tech.map((t, i) => (
                <li key={t} style={{ "--i": i } as React.CSSProperties}>
                  <Badge className="bg-white/5 border border-white/10 text-zinc-300 text-xs px-2.5 py-1 font-medium">{t}</Badge>
                </li>
              ))}
            </ul>
            {stats}
          </div>
          {actions}
        </div>
      </article>
    );
  }

  return (
    <article className="glare lift media-host project-card group relative flex flex-col h-full rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 focus-within:border-white/25 bg-zinc-950 p-1.5">
      <div className="relative aspect-[16/10]">{media}</div>
      <div className="relative z-[2] flex flex-col gap-3 p-4 pt-4 flex-1">
        <h3 className="text-lg font-bold tracking-tight text-white">{title}</h3>
        <p className="text-zinc-400 text-xs leading-relaxed line-clamp-3">{project.description}</p>
        <ul className="chip-row flex flex-wrap gap-1.5" aria-label="Built with">
          {project.tech.slice(0, 4).map((t, i) => (
            <li key={t} style={{ "--i": i } as React.CSSProperties}>
              <Badge className="bg-white/5 border border-white/10 text-zinc-400 text-[11px] px-2 py-0.5 font-medium">{t}</Badge>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-2">{actions}</div>
      </div>
    </article>
  );
}
