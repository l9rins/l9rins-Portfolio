/**
 * Section divider in the site's one visual language: an ordered-dither
 * hairline that is bright in the middle and dissolves toward the edges.
 */
export function DitherRule({ className = "" }: { className?: string }) {
  return (
    <div className={`flex justify-center py-6 ${className}`} aria-hidden="true">
      <div
        className="h-[9px] w-full max-w-[960px] opacity-30"
        style={{
          background: "url(/textures/rule.png) center / 100% 9px no-repeat",
          imageRendering: "pixelated",
        }}
      />
    </div>
  );
}
