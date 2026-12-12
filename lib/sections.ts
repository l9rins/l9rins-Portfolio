/**
 * Home page sections in order. Drives the section index labels ("02 / 07"),
 * the section HUD, and the numbers in the mobile menu, so they always agree.
 */
// Proof first: what was built, where, and what people said, before the
// offer (Services) and the supporting detail.
export const SECTIONS = [
  { id: "work", label: "Work" },
  { id: "about", label: "Experience" },
  { id: "testimonials", label: "Testimonials" },
  { id: "services", label: "Services" },
  { id: "activity", label: "Activity" },
  { id: "faq", label: "FAQ" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

const pad = (n: number) => String(n).padStart(2, "0");

export function sectionIndex(id: SectionId) {
  const i = SECTIONS.findIndex((s) => s.id === id);
  return { n: pad(i + 1), total: pad(SECTIONS.length), label: SECTIONS[i].label };
}
