/**
 * Section divider in the site's one visual language: an ordered-dither
 * hairline that is bright in the middle and dissolves toward the edges.
 *
 * It is also the handoff between sections: as it crosses the viewport it
 * opens out from the centre, and a bright read-head sweeps along it from
 * left to right (CSS view timeline, .rule in app/scroll.css). The next
 * section's index rule then draws itself, picking up where this one ended.
 */
export function DitherRule({ className = "" }: { className?: string }) {
  return (
    <div className={`flex justify-center py-6 ${className}`} aria-hidden="true">
      <div className="rule relative h-[9px] w-full max-w-[960px]">
        <div
          className="rule-tex absolute inset-0 opacity-30"
          style={{
            background: "url(/textures/rule.png) center / 100% 9px no-repeat",
            imageRendering: "pixelated",
          }}
        />
        <div className="rule-head" />
      </div>
    </div>
  );
}
