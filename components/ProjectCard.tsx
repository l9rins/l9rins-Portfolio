"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import { ArrowUpRight, Github } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ProjectProps {
  project: {
    id: number;
    title: string;
    description: string;
    tech: string[];
    tags?: string[];
    category?: string;
    image: string;
    video: string;
    link: string;
    github?: string;
    stats?: { label: string; value: string }[];
    color: string;
  };
  featured?: boolean;
}

/**
 * Project tile. Cursor-aware glare (CSS vars, no re-render), a 2px lift on
 * hover, video preview on hover or keyboard focus. Details that are revealed
 * on hover for mouse users are always visible on touch screens and whenever
 * the card has keyboard focus.
 */
export function ProjectCard({ project, featured = false }: ProjectProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const play = () => {
    const v = videoRef.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  };
  const pause = () => videoRef.current?.pause();

  const media = (
    <>
      <Image
        src={project.image}
        alt=""
        fill
        sizes={featured ? "(max-width: 768px) 100vw, 550px" : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 360px"}
        className="object-cover transition-[transform,opacity] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-within:scale-[1.03]"
      />
      {project.video && (
        <video
          ref={videoRef}
          src={project.video}
          loop
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-[400ms] group-hover:opacity-100 group-focus-within:opacity-100"
        />
      )}
    </>
  );

  const actions = (
    <div className="flex gap-2">
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        className="press nudge-diag nudge inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full bg-white text-black text-xs font-semibold"
      >
        View project
        <ArrowUpRight className="nudge-icon w-3.5 h-3.5" aria-hidden="true" />
        <span className="sr-only">: {project.title} (opens in a new tab)</span>
      </a>
      {project.github && project.github !== project.link && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="press inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full border border-white/15 text-white text-xs font-medium hover:border-white/30 transition-colors duration-150"
        >
          <Github className="w-3.5 h-3.5" aria-hidden="true" />
          Source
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
      <article
        onPointerMove={onPointerMove}
        onPointerEnter={play}
        onPointerLeave={pause}
        onFocus={play}
        onBlur={pause}
        className="glare lift group relative grid md:grid-cols-2 rounded-3xl overflow-hidden border border-white/10 hover:border-white/20 focus-within:border-white/25 bg-zinc-950"
      >
        <div className="relative aspect-video md:aspect-auto md:min-h-[400px] overflow-hidden bg-zinc-900">
          {media}
        </div>
        <div className="relative z-[2] p-6 md:p-10 flex flex-col gap-6 justify-between">
          <div>
            <p className="text-xs text-zinc-500 mb-3">Featured</p>
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-3">{project.title}</h3>
            <p className="text-zinc-400 text-sm md:text-[15px] leading-relaxed mb-5 max-w-[52ch]">{project.description}</p>
            <ul className="flex flex-wrap gap-1.5 mb-6" aria-label="Built with">
              {project.tech.map((t) => (
                <li key={t}>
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
    <article
      onPointerMove={onPointerMove}
      onPointerEnter={play}
      onPointerLeave={pause}
      onFocus={play}
      onBlur={pause}
      className="glare lift group relative flex flex-col h-full rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 focus-within:border-white/25 bg-zinc-950"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-zinc-900">{media}</div>
      <div className="relative z-[2] flex flex-col gap-3 p-5 flex-1">
        <h3 className="text-lg font-bold tracking-tight text-white">{project.title}</h3>
        <p className="text-zinc-400 text-xs leading-relaxed line-clamp-3">{project.description}</p>
        <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
          {project.tech.slice(0, 4).map((t) => (
            <li key={t}>
              <Badge className="bg-white/5 border border-white/10 text-zinc-400 text-[11px] px-2 py-0.5 font-medium">{t}</Badge>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-2">{actions}</div>
      </div>
    </article>
  );
}
