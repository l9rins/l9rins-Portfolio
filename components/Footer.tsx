"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Github, Twitter, Linkedin, Mail, Send, MapPin, ArrowUp, Check
} from "lucide-react";
import { SITE } from "@/lib/site";
import { CopyEmail } from "@/components/CopyEmail";
import { LoadTime } from "@/components/LoadTime";
import { scrollToId } from "@/lib/scroll";

export function Footer() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formData.name}`);
    const body = encodeURIComponent(formData.message + `\n\nFrom: ${formData.name}\nEmail: ${formData.email}`);
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <footer id="contact" className="relative z-10 bg-black overflow-hidden">

      {/* ===== GLOBAL COMMUNITY SECTION ===== */}
      <div className="relative py-10 border-t border-white/[0.04]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-[1100px] mx-auto px-6 md:px-10 text-center"
        >
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-white tracking-tight mb-2">
            Let&apos;s build something that scales
          </h2>
          <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed">
            Currently open to senior-level cloud security, full-stack, or AI/ML engineering roles.
          </p>

        </motion.div>
      </div>

      {/* ===== CONTACT FORM SECTION ===== */}
      <div id="contact-form" className="max-w-[1100px] mx-auto px-6 md:px-10 py-8 border-t border-white/[0.04]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: Brand & Info */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true }}
          >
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
                  className="press lift w-11 h-11 rounded-lg bg-zinc-900/80 border border-white/[0.08] flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/25"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            </div>

            {/* Location */}
            <div className="flex items-center gap-1.5 text-zinc-500 text-[11px]">
              <MapPin className="w-3 h-3" aria-hidden="true" />
              <span>Cebu City, Philippines</span>
            </div>
          </motion.div>

          {/* Right: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true }}
          >
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Your name"
                  aria-label="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-white/[0.03] border border-white/[0.06] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/15 focus:shadow-[0_0_0_3px_rgba(255,255,255,0.04)] shadow-[inset_0_1px_3px_0_rgba(0,0,0,0.4)] transition-all duration-200"
                />
                <input
                  type="email"
                  placeholder="you@company.com"
                  aria-label="Your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="bg-white/[0.03] border border-white/[0.06] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/15 focus:shadow-[0_0_0_3px_rgba(255,255,255,0.04)] shadow-[inset_0_1px_3px_0_rgba(0,0,0,0.4)] transition-all duration-200"
                />
              </div>
              <textarea
                placeholder="Tell me about your project, timeline, and goals..."
                aria-label="Your message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={4}
                className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20 focus:border-white/15 focus:shadow-[0_0_0_3px_rgba(255,255,255,0.04)] shadow-[inset_0_1px_3px_0_rgba(0,0,0,0.4)] transition-all duration-200 resize-none min-h-[80px]"
              />
              <motion.button
                type="submit"
                whileTap={submitted ? {} : { scale: 0.97 }}
                animate={submitted ? { borderRadius: '9999px' } : { borderRadius: '0.5rem' }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={`group/submit w-full relative flex items-center justify-center gap-2 font-semibold py-2.5 text-xs transition-colors overflow-hidden ${
                  submitted
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "bg-white text-black hover:bg-white/90"
                }`}
              >
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.span
                      key="success"
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Opened in your email app
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Send className="w-3.5 h-3.5 relative z-10" />
                      <span className="relative z-10">Write the email</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </form>
          </motion.div>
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
              className="press lift w-11 h-11 rounded-lg bg-zinc-900 border border-white/[0.08] flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/25"
              aria-label="Back to top"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
