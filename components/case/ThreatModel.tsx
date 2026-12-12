import type { CSSProperties } from "react";
import { STATUS_LABEL, type Threat, type ThreatStatus } from "@/lib/case-evidence";

/**
 * What can go wrong and what stops it, with the honest status of each:
 * handled in code, only partly, accepted by design, or still open.
 */
const ORDER: ThreatStatus[] = ["handled", "partial", "accepted", "open"];

export function ThreatModel({ scope, items }: { scope: string; items: Threat[] }) {
  const counts = ORDER.map((s) => [s, items.filter((t) => t.status === s).length] as const).filter(([, c]) => c > 0);
  return (
    <div className="threats">
      <div className="threats-head">
        <p className="threats-scope">{scope}</p>
        <ul className="threats-tally" aria-label="Summary">
          {counts.map(([s, c]) => (
            <li key={s}>
              <span className={`tm-dot tm-${s}`} aria-hidden="true" />
              <span className="text-white tabular-nums">{c}</span> {STATUS_LABEL[s].toLowerCase()}
            </li>
          ))}
        </ul>
      </div>
      <div className="threats-cols" aria-hidden="true">
        <span>Threat</span>
        <span>What stops it</span>
        <span>Where</span>
      </div>
      <ol className="threats-list">
        {items.map((t, i) => (
          <li key={t.threat} className="threat" style={{ "--i": i } as CSSProperties} data-status={t.status}>
            <p className="threat-name">
              <span className={`tm-chip tm-${t.status}`}>
                <span className={`tm-dot tm-${t.status}`} aria-hidden="true" />
                {STATUS_LABEL[t.status]}
              </span>
              <span>{t.threat}</span>
            </p>
            <p className="threat-control">{t.control}</p>
            <p className="threat-where">{t.where}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
