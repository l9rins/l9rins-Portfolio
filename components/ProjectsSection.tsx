"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ProjectCard } from "@/components/ProjectCard";
import { projects } from "@/lib/projects";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { spring } from "@/lib/motion";
import { SITE } from "@/lib/site";

const filters = ['All', 'Blockchain', 'AI/ML', 'Security', 'Infrastructure'];

export function ProjectsSection() {
  const [activeFilter, setActiveFilter] = useState('All');

  const filteredProjects = activeFilter === 'All'
    ? projects
    : projects.filter((p) => p.tags.includes(activeFilter));

  return (
    <section id="work" aria-labelledby="work-title" className="relative z-10 py-10 max-w-7xl mx-auto">
      {/* Section Header + Filters */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 gap-4">
        <div>
          <div>
            <h2 id="work-title" className="text-xl md:text-2xl lg:text-3xl font-bold text-white tracking-tight mb-2">
              Open source projects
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
          role="group"
          aria-label="Filter projects"
          className="flex flex-wrap gap-1 bg-zinc-900/60 p-1 rounded-full border border-white/[0.06]"
        >
          {filters.map((filter) => {
            const count = filter === 'All'
              ? projects.length
              : projects.filter(p => p.tags.includes(filter)).length;

            return (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  aria-pressed={activeFilter === filter}
                  className={`press relative px-3 min-h-[32px] text-[11px] font-medium rounded-full transition-colors duration-150 flex items-center gap-1.5 ${activeFilter === filter
                    ? 'text-black'
                    : 'text-zinc-400 hover:text-white'
                    }`}
                >
                  {activeFilter === filter && (
                    <motion.span
                      layoutId="activeFilter"
                      className="absolute inset-0 bg-white rounded-full"
                      transition={spring.slide}
                    />
                  )}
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

      {/* Featured Project (first one, full width) */}
      <AnimatePresence mode="wait">
        {filteredProjects.length > 0 && (
          <motion.div
            key={`featured-${activeFilter}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="mb-5"
          >
            <ProjectCard project={filteredProjects[0]} featured />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`grid-${activeFilter}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.25 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredProjects.slice(1).map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(index, 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Empty state */}
      {filteredProjects.length === 0 && (
        <div className="text-center py-16">
          <p className="text-zinc-500 text-sm">No projects in this category yet.</p>
        </div>
      )}

      {/* View All */}
      <div className="flex justify-center mt-10">
        <a
          href={`${SITE.github}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          className="press nudge flex items-center gap-2 px-6 min-h-[44px] bg-zinc-900/80 border border-white/[0.08] rounded-full text-white text-xs font-medium hover:border-white/20 transition-colors duration-150"
        >
          All repositories on GitHub
          <ArrowRight className="nudge-icon w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
