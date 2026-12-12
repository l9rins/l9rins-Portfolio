"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Reveal } from "@/components/ui/Reveal";
import {
  Github, Twitter, Linkedin, Mail, Send, MapPin, ArrowUp, Check
} from "lucide-react";
import { SITE } from "@/lib/site";
import { CopyEmail } from "@/components/CopyEmail";
import { LoadTime } from "@/components/LoadTime";
import { scrollToId } from "@/lib/scroll";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { RollText } from "@/components/ui/RollText";

export function Footer() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "message", string>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const validate = () => {
    const next: typeof errors = {};
    if (!formData.name.trim()) next.name = "Add your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) next.email = "Add an email I can reply to";
    if (formData.message.trim().length < 10) next.message = "A sentence or two about the project";
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      // Replays the shake and sends focus to the first field to fix.
      const form = formRef.current;
      if (form) {
        form.classList.remove("is-shaking");
        void form.offsetWidth;
        form.classList.add("is-shaking");
      }
      const first = (["name", "email", "message"] as const).find((k) => found[k]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formData.name}`);
    const body = encodeURIComponent(formData.message + `\n\nFrom: ${formData.name}\nEmail: ${formData.email}`);
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <footer id="contact" className="relative z-10 bg-black overflow-hidden" style={{ viewTimelineName: "--s-contact" } as CSSProperties}>

      {/* ===== GLOBAL COMMUNITY SECTION ===== */}
      <div className="relative py-10 md:py-16 border-t border-white/[0.04] overflow-hidden">
        <div className="horizon" aria-hidden="true">
          <div className="horizon-img" />
        </div>
        <Reveal className="relative z-[1] sec-head sec-head-end max-w-[1100px] mx-auto px-6 md:px-10 text-center">
          <SectionIndex id="contact" align="center" />
          <h2 className="wipe-text text-2xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-3">
            Let&apos;s build something that scales
          </h2>
          <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed">
            Currently open to senior-level cloud security, full-stack, or AI/ML engineering roles.
          </p>

        </Reveal>
      </div>

      {/* ===== CONTACT FORM SECTION ===== */}
      <div id="contact-form" className="max-w-[1100px] mx-auto px-6 md:px-10 py-8 border-t border-white/[0.04]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: Brand & Info */}
          <Reveal>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-white text-black flex items-center justify-center font-bold text-sm" aria-hidden="true">
                MB
              </div>
              <div>
                <div className="text-sm font-bold text-white">{SITE.name}</div>
                <CopyEmail className="text-[11px] min-h-[28px]" />
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-2 mb-5">
              {[
                { icon: Github, href: SITE.github, label: "GitHub" },
                { icon: Twitter, href: SITE.x, label: "X (Twitter)" },
                { icon: Linkedin, href: SITE.linkedin, label: "LinkedIn" },
                { icon: Mail, href: `mailto:${SITE.email}`, label: "Email" },
              ].map(({ icon: Icon, href, label }, i) => (
                <a
                  key={i}
                  href={href}
                  aria-label={label}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  data-tip={label}
                  className="press lift tip social-btn w-11 h-11 rounded-lg bg-zinc-900/80 border border-white/[0.08] flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/25"
                >
                  <Icon className="social-icon w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            </div>

            {/* Location */}
            <div className="flex items-center gap-1.5 text-zinc-500 text-[11px]">
              <MapPin className="w-3 h-3" aria-hidden="true" />
              <span>Cebu City, Philippines</span>
            </div>
          </Reveal>

          {/* Right: Contact Form */}
          <Reveal delay={40}>
            <form ref={formRef} onSubmit={handleSubmit} noValidate className="contact-form space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Your name"
                  aria-label="Your name"
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "err-name" : undefined}
                  data-invalid={errors.name ? "true" : undefined}
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  className="bg-white/[0.03] border border-white/[0.06] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/15 focus:shadow-[0_0_0_3px_rgba(255,255,255,0.04)] shadow-[inset_0_1px_3px_0_rgba(0,0,0,0.4)] transition-all duration-200"
                />
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  aria-label="Your email"
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? "err-email" : undefined}
                  data-invalid={errors.email ? "true" : undefined}
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: undefined });
                  }}
                  className="bg-white/[0.03] border border-white/[0.06] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/15 focus:shadow-[0_0_0_3px_rgba(255,255,255,0.04)] shadow-[inset_0_1px_3px_0_rgba(0,0,0,0.4)] transition-all duration-200"
                />
              </div>
              <textarea
                name="message"
                placeholder="Tell me about your project, timeline, and goals..."
                aria-label="Your message"
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? "err-message" : undefined}
                data-invalid={errors.message ? "true" : undefined}
                value={formData.message}
                onChange={(e) => {
                  setFormData({ ...formData, message: e.target.value });
                  if (errors.message) setErrors({ ...errors, message: undefined });
                }}
                rows={4}
                className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/15 focus:shadow-[0_0_0_3px_rgba(255,255,255,0.04)] shadow-[inset_0_1px_3px_0_rgba(0,0,0,0.4)] transition-all duration-200 resize-none min-h-[80px]"
              />
              {Object.values(errors).some(Boolean) && (
                <ul className="form-errors flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-rose-300" role="alert">
                  {(["name", "email", "message"] as const).map((k) =>
                    errors[k] ? (
                      <li key={k} id={`err-${k}`} className="err-in">
                        {errors[k]}
                      </li>
                    ) : null
                  )}
                </ul>
              )}
              <button
                type="submit"
                className={`press roll-host w-full relative flex items-center justify-center gap-2 font-semibold min-h-[44px] text-xs rounded-lg transition-colors duration-[250ms] ${
                  submitted ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" : "bg-white text-black hover:bg-white/90"
                }`}
              >
                <span className="icon-swap" aria-hidden="true">
                  <Send className="w-3.5 h-3.5" data-state={submitted ? "out" : "in"} />
                  <Check className="w-3.5 h-3.5" data-state={submitted ? "in" : "out"} />
                </span>
                <span className="icon-swap">
                  <span data-state={submitted ? "out" : "in"}><RollText>Write the email</RollText></span>
                  <span data-state={submitted ? "in" : "out"}>Opened in your email app</span>
                </span>
              </button>
            </form>
          </Reveal>
        </div>
      </div>

      {/* ===== BOTTOM BAR ===== */}
      <div className="border-t border-white/[0.04]">
        <div className="max-w-[1100px] mx-auto px-6 md:px-10 py-5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-zinc-500 text-[11px]">
              © {new Date().getFullYear()} {SITE.name}. Built with Next.js, deployed on Vercel.
            </p>

            <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
              <LoadTime />
            </p>

            <button
              onClick={() => scrollToId("top")}
              className="press lift to-top w-11 h-11 rounded-lg bg-zinc-900 border border-white/[0.08] flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/25 overflow-hidden"
              aria-label="Back to top"
            >
              <span className="to-top-icon" aria-hidden="true">
                <ArrowUp className="w-4 h-4" />
                <ArrowUp className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
