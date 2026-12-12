"use client";

import { ProjectCard } from "@/components/ProjectCard";
import { projects } from "@/lib/projects";
import { ArrowRight } from "lucide-react";
import { startTransition, useState, ViewTransition } from "react";
import { useSlidingPill } from "@/lib/useSlidingPill";
import type { CSSProperties } from "react";
import { SITE } from "@/lib/site";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { cardVT } from "@/lib/transitions";
import { ProjectIndex } from "@/components/work/ProjectIndex";

const filters = ['All', 'Blockchain', 'AI/ML', 'Security', 'Infrastructure'];

export function ProjectsSection() {
  const [activeFilter, setActiveFilter] = useState('All');
  const { containerRef, pillRef } = useSlidingPill<HTMLDivElement>(activeFilter);

  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter((p) => p.tags.includes(activeFilter));

  return (
    <section id="work" aria-labelledby="work-title" className="relative z-10 py-10 max-w-7xl mx-auto">
      {/* Section Header + Filters */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-4">
        <div>
          <div className="sec-head">
            <SectionIndex id="work" />
            <h2 id="work-title" className="sec-title text-white mb-2">
              Open source <span className="ac">projects</span>
            </h2>
            <p className="text-zinc-500 max-w-md text-xs leading-relaxed">
              Repositories spanning{' '}
              <span className="text-white font-medium">blockchain</span>
              ,{' '}
              <span className="text-white font-medium">cloud security</span>
              , and{' '}
              <span className="text-white font-medium">AI/ML systems</span>.
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div
          ref={containerRef}
          role="group"
          aria-label="Filter projects"
          className="relative flex flex-wrap gap-1 bg-zinc-900/60 p-1 rounded-full border border-white/[0.06]"
        >
          <span ref={pillRef} className="pill bg-white rounded-full" aria-hidden="true" />
          {filters.map((filter) => {
            const count = filter === 'All'
              ? projects.length
              : projects.filter(p => p.tags.includes(filter)).length;

            return (
                <button
                  key={filter}
                  // A transition, so the cards glide to their new places
                  // (<ViewTransition> per card) instead of re-mounting.
                  onClick={() => startTransition(() => setActiveFilter(filter))}
                  data-pill-key={filter}
                  aria-pressed={activeFilter === filter}
                  className={`press relative px-3 min-h-[32px] text-[11px] font-medium rounded-full transition-colors duration-150 flex items-center gap-1.5 ${activeFilter === filter
                    ? 'text-black'
                    : 'text-zinc-400 hover:text-white'
                    }`}
                >
                  <span className="relative z-10">{filter}</span>
                  <span className={`relative z-10 text-[8px] font-bold px-1 py-0.5 rounded-full min-w-[18px] text-center ${activeFilter === filter
                    ? 'bg-black/15'
                    : 'bg-white/10 text-zinc-500'
                    }`}>
                    {count}
                  </span>
                </button>
            );
          })}
        </div>
      </div>

      {/* Featured project, then the grid. Each card is a view-transition
          boundary: on a filter change, cards that stay slide to their new
          slot, the rest fade out, newcomers fade in. */}
      <div>
        {filteredProjects.length > 0 && (
          <div className="mb-5">
            <ViewTransition key={filteredProjects[0].slug} {...cardVT(filteredProjects[0].slug)}>
              <div className="work-card" style={{ "--i": 0 } as CSSProperties}>
                <ProjectCard project={filteredProjects[0]} featured />
              </div>
            </ViewTransition>
          </div>
        )}
        <div className="work-rail grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.slice(1).map((project, index) => (
            <ViewTransition key={project.slug} {...cardVT(project.slug)}>
              <div className="work-card h-full" style={{ "--i": index + 1 } as CSSProperties}>
                <ProjectCard project={project} />
              </div>
            </ViewTransition>
          ))}
        </div>
      </div>

      {filteredProjects.length > 2 && (
        <p className="work-rail-hint font-mono" aria-hidden="true">
          <span>Swipe for more</span>
          <span>{filteredProjects.length - 1} projects</span>
        </p>
      )}

      {/* Empty state */}
      {filteredProjects.length === 0 && (
        <div className="text-center py-16">
          <p className="text-zinc-500 text-sm">No projects in this category yet.</p>
        </div>
      )}

      <ProjectIndex />

      {/* View All */}
      <div className="flex justify-center mt-10">
        <a
          href={`${SITE.github}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          className="press dz-hover nudge flex items-center gap-2 px-6 min-h-[44px] bg-zinc-900/80 border border-white/[0.08] rounded-full text-white text-xs font-medium hover:border-white/20 transition-colors duration-150"
        >
          All repositories on GitHub
          <ArrowRight className="nudge-icon w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
