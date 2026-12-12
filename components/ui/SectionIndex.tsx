import { sectionIndex, type SectionId } from "@/lib/sections";

/**
 * "02 —— Work · 07" above a section title. The rule draws itself as the
 * section scrolls in (.sec-index in app/scroll.css): the visible half of the
 * handoff from the divider above.
 */
export function SectionIndex({ id, align = "left" }: { id: SectionId; align?: "left" | "center" }) {
  const { n, total, label } = sectionIndex(id);
  return (
    <p className={`sec-index ${align === "center" ? "justify-center" : ""}`} aria-hidden="true">
      <span className="text-white">{n}</span>
      <span className="sec-index-rule" />
      <span>{label}</span>
      <span className="text-zinc-600">/ {total}</span>
    </p>
  );
}
