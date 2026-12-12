import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Rail } from "@/components/ui/Rail";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { Instrument, type InstrumentKind } from "@/components/services/Instrument";
import { TransitionLink } from "@/components/nav/TransitionLink";

/**
 * What I build: four fields, each with a live dither "instrument" that
 * shows the work instead of an icon, and a link to the project that proves
 * it. Hovering a card plays a few seconds of that project's reel.
 */
const services: {
  kind: InstrumentKind;
  title: string;
  description: string;
  proof: { name: string; slug: string; reel: string; at: number };
  label: string;
  stat: { value: string; label: string };
}[] = [
  {
    kind: "cloud",
    stat: { value: "4", label: "Organizations secured" },
    title: "Cloud Security",
    description: "Hardening AWS hosting and the apps on it: least-privilege IAM, closed ports, S3 Block Public Access, secrets out of code, CSP and HSTS.",
    proof: { name: "AWS Cloud Sec Advisor", slug: "aws-cloud-sec-advisor", reel: "/work/aws-cloud-sec-advisor-reel.mp4", at: 7.9 },
    label: "A scan line sweeps a security policy and locks each line it passes",
  },
  {
    kind: "stack",
    stat: { value: "2 wks", label: "MVP ahead of schedule" },
    title: "Full-Stack Development",
    description: "Node.js, NestJS, React and Spring Boot. End-to-end apps, from the database to the deploy, reviewed for security before launch.",
    proof: { name: "SutoyDB", slug: "sutoydb", reel: "/work/sutoydb-reel.mp4", at: 7.9 },
    label: "A request travels down through the interface, API and database layers and the response returns",
  },
  {
    kind: "ai",
    stat: { value: "70B", label: "Llama 3.3, RAG-grounded" },
    title: "AI/ML Systems",
    description: "LLM apps with guardrails: RAG, agents limited to read-only tools, and prompt-injection screening, with Llama 3.3 70B, Gemini and Python.",
    proof: { name: "SecurCoach AI", slug: "securcoachai", reel: "/work/securcoachai-reel.mp4", at: 7.9 },
    label: "An answer streams in token by token beside a pulsing network",
  },
  {
    kind: "chain",
    stat: { value: "APAC", label: "Demo Day finalist" },
    title: "Blockchain & Fintech",
    description: "Soroban smart contracts in Rust on Stellar, with auth on every state change. KapwaFi was a Demo Day finalist at the APAC Stellar Hackathon.",
    proof: { name: "KapwaFi", slug: "kapwafi", reel: "/work/kapwafi-reel.mp4", at: 7.9 },
    label: "New blocks fill, link to the chain and slide along it",
  },
];

function ServiceCard({ service, index }: { service: (typeof services)[number]; index: number }) {
  return (
    <article
      style={{ "--i": index } as CSSProperties}
      className="svc-card media-host glare relative h-full bg-zinc-950/80 border border-white/[0.07] hover:border-white/[0.14] transition-colors duration-[250ms] rounded-xl p-2 flex flex-col"
      data-instrument-host
    >
      <Instrument kind={service.kind} reel={service.proof.reel} at={service.proof.at} label={service.label} />
      <div className="relative z-[2] flex flex-col flex-grow px-3 pt-4 pb-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-zinc-500 mb-2">
          {String(index + 1).padStart(2, "0")} <span className="text-zinc-700">/</span> {service.stat.value} {service.stat.label}
        </p>
        <h3 className="text-base font-semibold text-white tracking-tight mb-1.5">{service.title}</h3>
        <p className="text-zinc-400 text-xs leading-relaxed mb-4 flex-grow max-w-[52ch]">{service.description}</p>
        <TransitionLink
          href={`/work/${service.proof.slug}`}
          type="nav-forward"
          className="svc-proof roll-host nudge nudge-diag self-start inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-300 hover:text-white"
        >
          <span className="text-zinc-500">See it in</span> {service.proof.name}
          <ArrowUpRight className="nudge-icon w-3.5 h-3.5" aria-hidden="true" />
        </TransitionLink>
      </div>
    </article>
  );
}

export function WhatIBuild() {
  return (
    <section className="relative z-10" aria-labelledby="services-title">
      <div className="sec-head text-center mb-10">
        <SectionIndex id="services" align="center" />
        <h2 id="services-title" className="sec-title text-white mb-2">
          What I build
        </h2>
        <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed">
          Four fields, and the project that proves each one.
        </p>
      </div>

      <Rail label="Services" railClass="svc-rail relative grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
        {services.map((service, i) => (
          <ServiceCard key={service.title} service={service} index={i} />
        ))}
      </Rail>
    </section>
  );
}
