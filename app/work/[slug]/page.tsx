import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewTransition, type CSSProperties } from "react";
import { ArrowUpRight, Github, Star } from "lucide-react";
import { BackToWork } from "@/components/nav/BackToWork";
import { getNeighbours, getProject, pad2, projects } from "@/lib/projects";
import { getRepoFacts } from "@/lib/repo";
import { PAGE_VT, titleVT } from "@/lib/transitions";
import { SITE } from "@/lib/site";
import { CaseMedia } from "@/components/media/CaseMedia";
import { RollText } from "@/components/ui/RollText";
import { NeighbourCard } from "@/components/media/NeighbourCard";
import { Footer } from "@/components/Footer";
import { getEvidence } from "@/lib/case-evidence";
import { ArchDiagram } from "@/components/case/ArchDiagram";
import { ThreatModel } from "@/components/case/ThreatModel";
import { PolicyDiffs } from "@/components/case/PolicyDiff";

export const revalidate = 21600;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.title} · Case study · ${SITE.name}`,
    description: p.description,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.title} · ${SITE.name}`, description: p.tagline, url: `/work/${p.slug}`, type: "article" },
  };
}

const fmtMonth = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const { prev, next, index } = getNeighbours(slug);
  const facts = await getRepoFacts(project.repo);
  const n = pad2(index + 1);
  const total = pad2(projects.length);
  const ev = getEvidence(project.slug);

  return (
    <ViewTransition {...PAGE_VT}>
      <div className="case min-h-view bg-black text-white relative isolate">
        <div className="signal-field signal-field-case" aria-hidden="true" />

        <article className="relative z-10 max-w-[1100px] mx-auto px-6 md:px-10 pt-24 md:pt-24 pb-10" aria-labelledby="case-title">
          {/* Top row: back to the grid, and where this sits in the set */}
          <div className="case-rise flex items-center justify-between gap-4 mb-8 text-[11px]" style={{ "--i": 0 } as CSSProperties}>
            <BackToWork />
            <p className="font-mono text-zinc-500 tabular-nums">
              Project <span className="text-white">{n}</span> / {total}
            </p>
          </div>

          <header className="mb-8 md:mb-10 grid md:grid-cols-[1fr_auto] gap-6 items-end">
            <div>
              <p className="case-rise font-mono text-[11px] text-zinc-500 mb-3" style={{ "--i": 1 } as CSSProperties}>
                {project.tags.join(" · ")}
              </p>
              <h1 id="case-title" className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.02]">
                <ViewTransition {...titleVT(project.slug)}>
                  <span className="inline-block">{project.title}</span>
                </ViewTransition>
              </h1>
              <p className="case-rise text-zinc-400 text-base md:text-lg mt-4 max-w-[46ch] leading-relaxed" style={{ "--i": 2 } as CSSProperties}>
                {project.tagline}
              </p>
            </div>
            <div className="case-rise flex gap-2" style={{ "--i": 3 } as CSSProperties}>
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press roll-host nudge-diag nudge inline-flex items-center gap-1.5 px-5 min-h-[44px] rounded-full bg-white text-black text-xs font-semibold"
                  data-magnetic
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <RollText>Source on GitHub</RollText>
                  <ArrowUpRight className="nudge-icon w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              {facts?.homepage && (
                <a
                  href={facts.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press dz-hover inline-flex items-center gap-1.5 px-5 min-h-[44px] rounded-full border border-white/15 text-white text-xs font-medium hover:border-white/30 transition-colors duration-150"
                >
                  Live site
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
          </header>

          <CaseMedia project={project} index={n} total={total} />

          <div className="grid md:grid-cols-12 gap-10 md:gap-8 mt-12 md:mt-16">
            <section className="md:col-span-7 case-block" aria-labelledby="overview-title">
              <h2 id="overview-title" className="font-mono text-[11px] text-zinc-500 mb-4">
                <span className="text-white">01</span> — Overview
              </h2>
              <p className="text-zinc-200 text-lg md:text-xl leading-relaxed max-w-[56ch]">{project.description}</p>
              {facts?.description && facts.description !== project.description && (
                <p className="text-zinc-400 text-sm leading-relaxed mt-4 max-w-[60ch]">
                  <span className="font-mono text-[11px] text-zinc-500 mr-2">On GitHub</span>
                  {facts.description}
                </p>
              )}

              <h2 className="font-mono text-[11px] text-zinc-500 mt-10 mb-4">
                <span className="text-white">02</span> — Built with
              </h2>
              <ul className="chip-row flex flex-wrap gap-2" aria-label="Built with">
                {project.tech.map((t, i) => (
                  <li key={t} style={{ "--i": i } as CSSProperties} className="px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.04] text-xs text-zinc-200">
                    {t}
                  </li>
                ))}
              </ul>
            </section>

            <aside className="md:col-span-5 case-block" aria-label="Project facts">
              <dl className="facts">
                {project.stats?.map((s) => (
                  <div key={s.label} className="fact">
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
                {facts && (
                  <>
                    <div className="fact">
                      <dt>Started</dt>
                      <dd>
                        <time dateTime={facts.createdAt}>{fmtMonth.format(new Date(facts.createdAt))}</time>
                      </dd>
                    </div>
                    <div className="fact">
                      <dt>Last commit</dt>
                      <dd>
                        <time dateTime={facts.pushedAt}>{fmtMonth.format(new Date(facts.pushedAt))}</time>
                      </dd>
                    </div>
                    <div className="fact">
                      <dt>Stars</dt>
                      <dd className="inline-flex items-center gap-1.5">
                        <Star className="w-3 h-3" aria-hidden="true" />
                        {facts.stars}
                      </dd>
                    </div>
                  </>
                )}
              </dl>

              {facts && facts.languages.length > 0 && (
                <div className="mt-6">
                  <p className="font-mono text-[11px] text-zinc-500 mb-2">Languages, by code size</p>
                  <div className="lang-bar" role="img" aria-label={facts.languages.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(", ")}>
                    {facts.languages.map((l, i) => (
                      <span key={l.name} className="lang-seg" style={{ "--w": l.share, "--i": i } as CSSProperties} />
                    ))}
                  </div>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-zinc-400" aria-hidden="true">
                    {facts.languages.map((l, i) => (
                      <li key={l.name} className="inline-flex items-center gap-1.5">
                        <span className="lang-key" style={{ "--i": i } as CSSProperties} />
                        {l.name} <span className="text-zinc-600">{(l.share * 100).toFixed(1)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>

          {ev && (
            <>
              <section className="case-sec case-block" aria-labelledby="arch-title">
                <h2 id="arch-title" className="font-mono text-[11px] text-zinc-500 mb-5">
                  <span className="text-white">03</span> — Architecture
                </h2>
                <ArchDiagram a={ev.architecture} id={project.slug} />
              </section>

              <section className="case-sec case-block" aria-labelledby="threat-title">
                <h2 id="threat-title" className="font-mono text-[11px] text-zinc-500 mb-5">
                  <span className="text-white">04</span> — Threat model
                </h2>
                <ThreatModel scope={ev.threats.scope} items={ev.threats.items} />
              </section>

              {ev.policies && (
                <section className="case-sec case-block" aria-labelledby="policy-title">
                  <h2 id="policy-title" className="font-mono text-[11px] text-zinc-500 mb-5">
                    <span className="text-white">05</span> — IAM, before and after
                  </h2>
                  <PolicyDiffs intro={ev.policies.intro} items={ev.policies.items} />
                </section>
              )}
            </>
          )}

          {/* Prev / next: their media morphs into this hero when clicked */}
          <nav aria-label="More projects" className="mt-20 md:mt-28">
            <p className="font-mono text-[11px] text-zinc-500 mb-4">Keep going</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {prev.slug !== next.slug && <NeighbourCard project={prev} dir="prev" />}
              <NeighbourCard project={next} dir="next" />
            </div>
          </nav>
        </article>

        <Footer />
      </div>
    </ViewTransition>
  );
}
