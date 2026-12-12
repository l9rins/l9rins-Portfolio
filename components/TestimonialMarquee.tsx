import { Star } from 'lucide-react';
import type { CSSProperties } from 'react';
import { SectionIndex } from '@/components/ui/SectionIndex';

interface Testimonial {
    quote: string;
    name: string;
    role: string;
    initials: string;
    rating?: number;
}

const testimonials: Testimonial[] = [
    {
        quote: 'Built our entire platform from scratch and shipped it ahead of schedule. Exactly the kind of engineer you want on a project with no room for error.',
        name: 'Carlos Tiusas',
        role: 'Founder, Rothman Ashbury Asset Management',
        initials: 'CT',
        rating: 5,
    },
    {
        quote: 'Clean, modern design with a backend that just works. Our customers noticed the difference immediately.',
        name: 'Christyl Joy Salarda',
        role: 'Co-Founder, 9pm Vintage',
        initials: 'CS',
        rating: 5,
    },
    {
        quote: 'Fast, reliable, and every deliverable came back polished. Raised the bar for what I expect from a collaborator.',
        name: 'Kevin Ray Go',
        role: 'Virtual Assistant, Freelance',
        initials: 'KG',
        rating: 5,
    },
    {
        quote: 'Took a vague brief and turned it into something that exceeded what we even imagined. That\u2019s rare.',
        name: 'Denielle Marie Zambrano',
        role: 'Virtual Assistant, Freelance',
        initials: 'DZ',
        rating: 5,
    },
    {
        quote: 'A rare find \u2014 someone who speaks both engineering and business. Solves the right problem, not just the obvious one.',
        name: 'Anonymous',
        role: 'Founder, International Society of Equity Analysts',
        initials: 'AN',
        rating: 5,
    },
];

function StarRating({ count = 5 }: { count?: number }) {
    return (
        <div className="flex gap-0.5 mb-2.5" role="img" aria-label={`${count} out of 5 stars`}>
            {Array.from({ length: count }).map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-white/60 text-white/60" aria-hidden="true" />
            ))}
        </div>
    );
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
    return (
        <figure className="quote-card flex-shrink-0 w-[280px] md:w-[260px] mx-2 rounded-xl border border-white/[0.06] bg-white/[0.015] hover:border-white/[0.12] hover:bg-white/[0.03] transition-colors duration-[250ms] relative overflow-hidden p-4 md:p-3.5">
            <span
                className="quote-glyph absolute -top-4 -left-2 text-[80px] md:text-[70px] font-serif leading-none text-white/[0.04] pointer-events-none select-none z-0"
                aria-hidden="true"
            >
                &ldquo;
            </span>
            <div className="relative z-10">
                <StarRating count={testimonial.rating} />
                <blockquote className="text-xs md:text-[11px] text-zinc-300 leading-relaxed mb-3">&ldquo;{testimonial.quote}&rdquo;</blockquote>
                <figcaption className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center" aria-hidden="true">
                        <span className="text-[9px] font-mono text-zinc-400">{testimonial.initials}</span>
                    </div>
                    <div>
                        <p className="text-[11px] md:text-[10px] font-medium text-zinc-300">{testimonial.name}</p>
                        <p className="text-[10px] md:text-[9px] text-zinc-400">{testimonial.role}</p>
                    </div>
                </figcaption>
            </div>
        </figure>
    );
}

/**
 * Auto-scrolling testimonials. CSS-only loop (.marquee): pauses on hover or
 * keyboard focus, and with reduced motion becomes a plain scrollable row.
 */
export function TestimonialMarquee() {
    return (
        <section className="relative py-12 overflow-hidden" aria-labelledby="testimonials-title">
            <div className="sec-head text-center mb-8">
                <SectionIndex id="testimonials" align="center" />
                <h2 id="testimonials-title" className="text-xl md:text-2xl lg:text-3xl font-bold text-white tracking-tight mb-2">
                    What people say
                </h2>
                <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed">
                    Feedback from colleagues, clients, and collaborators.
                </p>
            </div>

            <div className="marquee-mask marquee-scroll relative quote-drift">
                <div className="marquee flex w-max" style={{ "--marquee-duration": "60s" } as CSSProperties}>
                    {[0, 1].map((copy) => (
                        <div key={copy} className="flex" aria-hidden={copy === 1 ? true : undefined}>
                            {testimonials.map((t) => (
                                <TestimonialCard key={`${copy}-${t.name}`} testimonial={t} />
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
