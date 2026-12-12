"use client";

import { useState, type CSSProperties } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { SITE } from "@/lib/site";

interface Role {
  id: number;
  title: string;
  company: string;
  period: [string, string];
  result: string;
  description: string;
  achievements: string[];
  skills: string[];
}

const roles: Role[] = [
  {
    id: 1,
    title: "Full Stack Web Developer",
    company: "Graham & Doddsville",
    period: ["Aug 2025", "Jul 2026"],
    result: "MVP shipped two weeks early",
    description: "Architected a custom value investing education platform from the ground up.",
    achievements: [
      "Owned the complete frontend to backend development lifecycle.",
      "Accelerated the project timeline by delivering the MVP two weeks ahead of schedule.",
      "Designed and deployed a scalable architecture tailored to the client's needs.",
    ],
    skills: ["React", "Node.js", "Full Stack", "Web Architecture"],
  },
  {
    id: 2,
    title: "Head of Creative Services",
    company: "Wildcats Esports League",
    period: ["May 2025", "Feb 2026"],
    result: "+40% audience reach, team of 9",
    description: "Directed comprehensive event coverage and creative strategies for a major collegiate esports organization.",
    achievements: [
      "Managed and led a 9-member creative team, driving a 40% increase in audience reach.",
      "Secured and integrated high-profile sponsorships from Globe Telecom and Mountain Dew.",
      "Spearheaded the successful organization of a tri-school Esports League.",
    ],
    skills: ["Creative Direction", "Team Leadership", "Adobe Creative Suite", "Figma"],
  },
  {
    id: 3,
    title: "Social Media Manager & Strategist",
    company: "Freelance",
    period: ["Jul 2020", "Feb 2025"],
    result: "830K views in 28 days",
    description: "Managed and scaled digital presence for multiple brands targeting the United States market.",
    achievements: [
      "Achieved over 830,000 views in a single 28-day period by scaling two Facebook pages.",
      "Drove a massive 1,000% increase in organic reach through strategic content deployment.",
      "Generated over 53,000 engagements and managed 613+ direct messaging conversations.",
    ],
    skills: ["Digital Strategy", "Meta Business Suite", "Growth Marketing", "Community Building"],
  },
];

/**
 * Experience as a ledger: one scannable row per role (dates, role, the one
 * result that matters), each opening into the detail. A sticky left column
 * holds the heading; the dotted rail beside the rows fills as you scroll
 * (CSS view timeline, .ledger in app/sections.css).
 */
export function Timeline() {
  const [open, setOpen] = useState<number | null>(roles[0].id);

  return (
    <section id="history" aria-labelledby="history-title" className="split py-16 md:py-20">
      <div className="split-aside">
        <div className="sec-head">
          <SectionIndex id="about" />
          <h2 id="history-title" className="sec-title text-white mb-3">
            Where I&apos;ve <span className="ac">worked</span>
          </h2>
          <p className="text-zinc-400 max-w-xs text-xs leading-relaxed">
            Engineering, creative leadership and growth, most recent first. Open a role for the detail.
          </p>
        </div>
        <a
          href={SITE.resume}
          target="_blank"
          rel="noopener noreferrer"
          className="press dz-hover nudge nudge-diag mt-6 inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-lg border border-white/15 bg-white/[0.04] text-xs font-semibold text-white hover:border-white/25"
        >
          Full resume
          <ArrowUpRight className="nudge-icon w-3.5 h-3.5" aria-hidden="true" />
          <span className="sr-only">(PDF, opens in a new tab)</span>
        </a>
      </div>

      <ol className="ledger">
        <span className="ledger-rail" aria-hidden="true">
          <span className="ledger-fill" />
        </span>
        {roles.map((role, i) => {
          const isOpen = open === role.id;
          const panelId = `role-${role.id}`;
          return (
            <li key={role.id} className="ledger-row" data-open={isOpen} style={{ "--i": i } as CSSProperties}>
              <span className="ledger-node" aria-hidden="true" />
              <h3>
                <button
                  type="button"
                  className="ledger-head"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : role.id)}
                >
                  <span className="ledger-when font-mono">
                    <span>{role.period[0]}</span>
                    <span className="text-zinc-600">{role.period[1]}</span>
                  </span>
                  <span className="ledger-who">
                    <span className="block text-sm md:text-base font-semibold text-white tracking-tight">{role.title}</span>
                    <span className="block text-xs text-zinc-400 mt-0.5">{role.company}</span>
                  </span>
                  <span className="ledger-result font-mono">{role.result}</span>
                  <span className="ledger-toggle" aria-hidden="true">
                    <Plus className="w-3.5 h-3.5" />
                  </span>
                </button>
              </h3>
              <div className="ledger-panel" style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}>
                <div className="overflow-hidden">
                  <div id={panelId} role="region" aria-label={`${role.title}, details`} inert={!isOpen} className="ledger-body">
                    <p className="text-zinc-300 text-xs leading-relaxed mb-3 max-w-[60ch]">{role.description}</p>
                    <ul className="space-y-1.5 mb-4">
                      {role.achievements.map((a) => (
                        <li key={a} className="flex items-start gap-2.5 text-xs text-zinc-400 leading-relaxed">
                          <span className="ledger-tick" aria-hidden="true" />
                          {a}
                        </li>
                      ))}
                    </ul>
                    <ul className="flex flex-wrap gap-1.5" aria-label="Skills">
                      {role.skills.map((s) => (
                        <li key={s} className="px-2 py-0.5 text-[10px] font-medium text-zinc-400 bg-white/[0.03] border border-white/[0.08] rounded">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
