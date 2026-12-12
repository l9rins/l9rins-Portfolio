import type { ReactNode } from "react";

/**
 * Label that rolls up on hover: the text slides out the top while an
 * identical copy slides in from below (CSS: .roll in app/micro.css; the
 * trigger is the nearest .roll-host). The copy is hidden from assistive tech.
 */
export function RollText({ children }: { children: ReactNode }) {
  return (
    <span className="roll">
      <span className="roll-a">{children}</span>
      <span className="roll-b" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
