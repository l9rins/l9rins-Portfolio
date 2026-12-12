"use client";

import { ProjectCard } from "@/components/ProjectCard";
import { projects } from "@/lib/projects";
import { ArrowRight } from "lucide-react";
import { ViewTransition } from "react";
import type { CSSProperties } from "react";
import { SITE } from "@/lib/site";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { cardVT } from "@/lib/transitions";
import { ProjectIndex } from "@/components/work/ProjectIndex";

// Four projects need no filter: the featured one, then the rest.
export function ProjectsSection() {
  const filteredProjects = projects;

  return (
    <section id="work" aria-labelledby="work-title" className="relative z-10 py-10 max-w-7xl mx-auto">
      {/* Section header */}
      <div className="mb-10">
        <div>
          <div className="sec-head">
            <SectionIndex id="work" />
            <h2 id="work-title" className="sec-title text-white mb-2">
              Open source <span className="ac">projects</span>
            </h2>
            <p className="text-zinc-400 max-w-md text-xs leading-relaxed">
              Repositories spanning{' '}
              <span className="text-white font-medium">blockchain</span>
              ,{' '}
              <span className="text-white font-medium">cloud security</span>
              , and{' '}
              <span className="text-white font-medium">AI/ML systems</span>.
            </p>
          </div>
        </div>

      </div>

      {/* Featured project, then the grid. Each card is a view-transition
          boundary, shared with its case study page. */}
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
          <p className="text-zinc-400 text-sm">No projects in this category yet.</p>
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
