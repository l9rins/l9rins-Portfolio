import type { CSSProperties } from "react";
import { Atom, Zap, Code, Palette, Server, Database, Container, Cloud, GitBranch, PenTool, Shield, Brain, Link } from "lucide-react";

interface TechIcon {
  name: string;
  icon: React.ReactNode;
  color: string;
}

const techStack: TechIcon[] = [
  { name: "React", icon: <Atom className="w-3.5 h-3.5" />, color: "#61DAFB" },
  { name: "Next.js", icon: <Zap className="w-3.5 h-3.5" />, color: "#FFFFFF" },
  { name: "TypeScript", icon: <Code className="w-3.5 h-3.5" />, color: "#3178C6" },
  { name: "Tailwind", icon: <Palette className="w-3.5 h-3.5" />, color: "#06B6D4" },
  { name: "Node.js", icon: <Server className="w-3.5 h-3.5" />, color: "#339933" },
  { name: "Python", icon: <Code className="w-3.5 h-3.5" />, color: "#3776AB" },
  { name: "PostgreSQL", icon: <Database className="w-3.5 h-3.5" />, color: "#336791" },
  { name: "MongoDB", icon: <Database className="w-3.5 h-3.5" />, color: "#47A248" },
  { name: "Docker", icon: <Container className="w-3.5 h-3.5" />, color: "#2496ED" },
  { name: "AWS", icon: <Cloud className="w-3.5 h-3.5" />, color: "#FF9900" },
  { name: "Stellar", icon: <Link className="w-3.5 h-3.5" />, color: "#14B6E7" },
  { name: "Java", icon: <Shield className="w-3.5 h-3.5" />, color: "#ED8B00" },
  { name: "Spring Boot", icon: <Server className="w-3.5 h-3.5" />, color: "#6DB33F" },
  { name: "Git", icon: <GitBranch className="w-3.5 h-3.5" />, color: "#F05032" },
  { name: "Figma", icon: <PenTool className="w-3.5 h-3.5" />, color: "#F24E1E" },
  { name: "AI/ML", icon: <Brain className="w-3.5 h-3.5" />, color: "#D97757" },
];

export const TECH_COUNT = techStack.length;
/** Plain names, for the phone hero where a marquee would just be motion. */
export const TECH_NAMES = techStack.map((t) => t.name);

export function TechMarquee() {
  // Two copies make the loop seamless; the copy is hidden from screen readers.
  // Pure CSS (.marquee): runs on the compositor, pauses on hover, and stops
  // entirely with reduced motion.
  return (
    <div className="marquee-mask flex-1 min-w-0 overflow-hidden">
      <div className="marquee flex w-max" style={{ "--marquee-duration": "40s" } as CSSProperties}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex gap-3 md:gap-4 pr-3 md:pr-4" aria-hidden={copy === 1 ? true : undefined} aria-label={copy === 0 ? "Tech stack" : undefined}>
            {techStack.map((tech) => (
              <li
                key={tech.name}
                className="tech-chip group/chip flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.09] hover:bg-white/[0.1] hover:border-white/20 transition-colors duration-150"
                style={{ "--brand": tech.color } as CSSProperties}
              >
                <span className="text-zinc-400 transition-[color,transform] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/chip:text-[var(--brand)] group-hover/chip:rotate-[360deg]" aria-hidden="true">
                  {tech.icon}
                </span>
                <span className="text-[11px] font-medium whitespace-nowrap text-zinc-200 group-hover/chip:text-white transition-colors duration-150">
                  {tech.name}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
