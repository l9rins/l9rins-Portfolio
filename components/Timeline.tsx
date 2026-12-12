
import { Briefcase, Check } from "lucide-react";
import { SectionIndex } from "@/components/ui/SectionIndex";

interface TimelineItem {
  id: number;
  title: string;
  company: string;
  period: string;
  description: string;
  achievements: string[];
  techStack: string[];
}

const timelineData: TimelineItem[] = [
  {
    id: 1,
    title: "Full Stack Web Developer",
    company: "Graham & Doddsville",
    period: "August 2025 - July 2026",
    description: "Architected a custom value investing education platform from the ground up.",
    achievements: [
      "Owned the complete frontend to backend development lifecycle.",
      "Accelerated the project timeline by delivering the MVP two weeks ahead of schedule.",
      "Designed and deployed a scalable architecture tailored to the client's needs."
    ],
    techStack: ["React", "Node.js", "Full Stack", "Web Architecture"]
  },
  {
    id: 2,
    title: "Head of Creative Services",
    company: "Wildcats Esports League",
    period: "May 2025 - February 2026",
    description: "Directed comprehensive event coverage and creative strategies for a major collegiate esports organization.",
    achievements: [
      "Managed and led a 9-member creative team, driving a 40% increase in audience reach.",
      "Secured and integrated high-profile sponsorships from Globe Telecom and Mountain Dew.",
      "Spearheaded the successful organization of a tri-school Esports League."
    ],
    techStack: ["Creative Direction", "Team Leadership", "Adobe Creative Suite", "Figma"]
  },
  {
    id: 3,
    title: "Social Media Manager & Strategist",
    company: "Freelance",
    period: "July 2020 - February 2025",
    description: "Managed and scaled digital presence for multiple brands targeting the United States market.",
    achievements: [
      "Achieved over 830,000 views in a single 28-day period by scaling two Facebook pages.",
      "Drove a massive 1,000% increase in organic reach through strategic content deployment.",
      "Generated over 53,000 engagements and managed 613+ direct messaging conversations."
    ],
    techStack: ["Digital Strategy", "Meta Business Suite", "Growth Marketing", "Community Building"]
  }
];

/**
 * Experience timeline. Server-rendered; the section fades in through the
 * page's <Reveal>. The centre line fills as you scroll using a CSS
 * scroll-driven animation (.tl-progress), which is skipped where browsers
 * don't support it or the visitor prefers reduced motion.
 */
export function Timeline() {
  return (
    <section id="history" aria-labelledby="history-title" className="py-16 bg-black relative overflow-hidden">
      <div className="max-w-[1100px] mx-auto px-6 md:px-10 relative z-10">
        <div className="sec-head text-center mb-14">
          <SectionIndex id="about" align="center" />
          <h2 id="history-title" className="text-xl md:text-2xl lg:text-3xl font-bold text-white tracking-tight mb-2">
            Experience
          </h2>
          <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed">
            Full-stack development, creative leadership and digital strategy, most recent first.
          </p>
        </div>

        <div className="relative">
          {/* Centre line, with a scroll-linked fill on top */}
          <div
            className="absolute left-[18px] md:left-1/2 top-0 bottom-0 w-px -translate-x-1/2"
            style={{ background: "linear-gradient(to bottom, transparent 0%, #3f3f46 10%, #3f3f46 90%, transparent 100%)" }}
            aria-hidden="true"
          >
            <div className="tl-progress h-full w-full origin-top bg-gradient-to-b from-white via-white to-transparent" />
          </div>

          <ol className="space-y-8 md:space-y-20">
            {timelineData.map((item, index) => (
              <li key={item.id} className={`tl-item group relative flex flex-col md:flex-row gap-6 md:gap-0 ${index % 2 === 0 ? "md:flex-row-reverse" : ""}`}>
                <div
                  className="tl-dot absolute left-[18px] md:left-1/2 -translate-x-1/2 w-3 h-3 bg-black border-[1.5px] border-white rounded-full z-20 mt-1.5 md:mt-0"
                  aria-hidden="true"
                />

                <article className={`tl-card ${index % 2 === 0 ? "tl-card-r" : "tl-card-l"} flex-1 md:w-1/2 pl-10 md:pl-0 md:px-12`}>
                  <p className="text-[11px] font-mono text-zinc-400 mb-1.5 md:hidden">{item.period}</p>
                  <h3 className="text-lg md:text-xl font-bold text-white mb-1">{item.title}</h3>
                  <p className="text-zinc-400 font-medium mb-3 flex items-center gap-1.5 text-xs">
                    <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                    {item.company}
                  </p>
                  <p className="text-zinc-400 leading-relaxed mb-4 text-xs max-w-[60ch]">{item.description}</p>
                  <ul className="space-y-2 mb-4">
                    {item.achievements.map((achievement, i) => (
                      <li key={i} className="flex items-start gap-2 text-[11px] text-zinc-300">
                        <Check className="w-3 h-3 mt-0.5 shrink-0 text-emerald-400" aria-hidden="true" />
                        {achievement}
                      </li>
                    ))}
                  </ul>
                  <ul className="flex flex-wrap gap-1.5" aria-label="Skills">
                    {item.techStack.map((tech) => (
                      <li key={tech} className="px-2 py-0.5 text-[10px] font-semibold text-zinc-400 bg-zinc-900 border border-zinc-800 rounded">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </article>

                {/* Date side (desktop) */}
                <div className="hidden md:flex flex-1 md:w-1/2 justify-end md:px-12 items-start" aria-hidden="true">
                  <div className={`${index % 2 === 0 ? "text-right" : "text-left"} w-full relative`}>
                    <div className={`tl-watermark text-6xl font-black text-white/[0.04] select-none absolute top-0 ${index % 2 === 0 ? "right-0" : "left-0"} -z-10 leading-none`}>
                      {item.period.split(" ")[0]}
                    </div>
                    <div className="tl-period text-[11px] font-mono text-zinc-400 mt-3 border-t border-zinc-800 pt-3 inline-block">
                      {item.period}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
