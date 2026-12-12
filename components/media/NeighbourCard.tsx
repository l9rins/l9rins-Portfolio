import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Project } from "@/lib/projects";
import { TransitionLink } from "@/components/nav/TransitionLink";

/**
 * Previous/next project. The whole page slides sideways to it. Deliberately
 * not a shared element: these thumbnails sit at the bottom of every case
 * study, so sharing names with the home grid made the grid cards fly off to
 * them on every home → case navigation.
 */
export function NeighbourCard({ project, dir }: { project: Project; dir: "prev" | "next" }) {
  const Arrow = dir === "prev" ? ArrowLeft : ArrowRight;
  return (
    <TransitionLink
      href={`/work/${project.slug}`}
      type={dir === "prev" ? "nav-prev" : "nav-next"}
      className={`neighbour media-host glare group relative flex items-center gap-4 p-2 pr-5 rounded-2xl border border-white/10 hover:border-white/20 bg-zinc-950 ${dir === "next" ? "sm:flex-row-reverse sm:text-right sm:pl-5 sm:pr-2" : ""}`}
      data-cursor-label={dir === "prev" ? "Previous" : "Next"}
    >
      <div className="nb-thumb relative w-28 sm:w-36 aspect-[16/10] shrink-0 rounded-xl overflow-hidden bg-zinc-900">
          <Image src={project.image} alt="" fill sizes="144px" className="media-img object-cover" />
      </div>
      <div className="relative z-[2] min-w-0 flex-1">
        <p className="font-mono text-[11px] text-zinc-500 mb-1 inline-flex items-center gap-1.5">
          <Arrow className="neighbour-arrow w-3 h-3" aria-hidden="true" />
          {dir === "prev" ? "Previous" : "Next"}
        </p>
        <p className="text-base md:text-lg font-semibold text-white truncate">
          {project.title}
        </p>
      </div>
    </TransitionLink>
  );
}
