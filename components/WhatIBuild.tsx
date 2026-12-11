"use client";

import type { PointerEvent } from "react";
import { Cloud, Code, Brain, Link } from "lucide-react";

const services = [
  {
    icon: Cloud,
    title: "Cloud Security",
    description: "AWS, JumpCloud, Fortinet, ISC2 — hardening cloud infrastructure and identity management for production environments.",
    color: "from-white/20 to-white/10",
    accentColor: "#ffffff",
    stats: { value: "5+", label: "Certifications" },
  },
  {
    icon: Code,
    title: "Full-Stack Development",
    description: "Spring Boot, React, Node.js — end-to-end application development from database to deployment.",
    color: "from-white/20 to-white/10",
    accentColor: "#ffffff",
    stats: { value: "24", label: "Projects" },
  },
  {
    icon: Brain,
    title: "AI/ML Systems",
    description: "Anthropic API, Python, Streamlit — intelligent systems for cybersecurity coaching, candidate scoring, and predictive analytics.",
    color: "from-white/20 to-white/10",
    accentColor: "#ffffff",
    stats: { value: "4", label: "AI Apps" },
  },
  {
    icon: Link,
    title: "Blockchain & Fintech",
    description: "Stellar SDK, on-chain lending protocols — APAC Demo Day winner, building decentralized financial infrastructure.",
    color: "from-white/20 to-white/10",
    accentColor: "#ffffff",
    stats: { value: "APAC", label: "Demo Day" },
  },
];

function ServiceCard({ service }: { service: typeof services[0] }) {
  const Icon = service.icon;

  // Cursor-aware glare: write the pointer position to CSS vars, no re-render.
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <article
      onPointerMove={onPointerMove}
      className="glare relative h-full bg-zinc-950/80 border border-white/[0.07] hover:border-white/[0.14] transition-colors duration-[250ms] rounded-xl p-5 min-h-[200px] md:min-h-[240px] flex flex-col"
    >
      <div className="relative z-[2] flex flex-col h-full">
        <div className="w-9 h-9 mb-4 rounded-lg border border-white/15 bg-white/[0.04] flex items-center justify-center">
          <Icon className="w-4 h-4 text-white" aria-hidden="true" />
        </div>
        <h3 className="text-sm font-semibold text-white tracking-tight mb-1.5">{service.title}</h3>
        <p className="text-zinc-400 text-xs leading-relaxed mb-4 flex-grow max-w-[60ch]">{service.description}</p>
        {service.stats && (
          <p className="mt-auto pt-3 border-t border-white/[0.06] flex items-baseline gap-2">
            <span className="text-base font-bold text-white">{service.stats.value}</span>
            <span className="text-[11px] text-zinc-500">{service.stats.label}</span>
          </p>
        )}
      </div>
    </article>
  );
}

export function WhatIBuild() {
  return (
    <section className="relative z-10" aria-labelledby="services-title">
      <div className="text-center mb-10">
        <h2 id="services-title" className="text-xl md:text-2xl lg:text-3xl font-bold text-white tracking-tight mb-2">
          What I build
        </h2>
        <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed">
          Four areas I work in, from cloud infrastructure to decentralized finance.
        </p>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
        {services.map((service) => (
          <ServiceCard key={service.title} service={service} />
        ))}
      </div>
    </section>
  );
}
