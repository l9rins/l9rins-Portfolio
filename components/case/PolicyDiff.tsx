"use client";

import { useState } from "react";
import type { PolicyDiff as Diff } from "@/lib/case-evidence";

/**
 * A FAIL policy beside the PASS policy that replaces it. Lines that only
 * exist on one side are marked − / +. Side by side on wide screens; on a
 * phone, one side at a time with a Before / After switch, so the JSON stays
 * readable instead of shrinking into two slivers.
 */

function tokens(line: string) {
  // "key": value  →  dim keys, bright strings, everything else as is
  const out: { t: string; c: string }[] = [];
  const re = /("(?:[^"\\]|\\.)*")(\s*:)?|([{}\[\],])|([^"{}\[\],]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1] && m[2]) out.push({ t: m[1], c: "pd-key" }, { t: m[2], c: "pd-punct" });
    else if (m[1]) out.push({ t: m[1], c: "pd-str" });
    else if (m[3]) out.push({ t: m[3], c: "pd-punct" });
    else out.push({ t: m[4], c: "" });
  }
  return out;
}

function Code({ json, other, mark, label, side }: { json: string; other: string; mark: "-" | "+"; label: string; side: "before" | "after" }) {
  const otherLines = new Set(other.split("\n").map((l) => l.trim().replace(/,$/, "")));
  return (
    <div className={`pd-pane pd-${side}`}>
      <p className="pd-label">
        <span className={`tm-dot ${side === "before" ? "tm-open" : "tm-handled"}`} aria-hidden="true" />
        {label}
      </p>
      <pre className="pd-code" tabIndex={0}>
        <code>
          {json.split("\n").map((line, i) => {
            const key = line.trim().replace(/,$/, "");
            const changed = key.length > 1 && !otherLines.has(key);
            return (
              <span key={i} className={changed ? `pd-line pd-changed pd-${side}-line` : "pd-line"}>
                <span className="pd-gutter" aria-hidden="true">
                  {changed ? mark : " "}
                </span>
                {tokens(line).map((tk, j) => (
                  <span key={j} className={tk.c || undefined}>
                    {tk.t}
                  </span>
                ))}
                {"\n"}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

function One({ d }: { d: Diff }) {
  const [side, setSide] = useState<"before" | "after">("after");
  return (
    <article className="pd" data-side={side}>
      <header className="pd-head">
        <div>
          <h3 className="pd-title">{d.title}</h3>
          <p className="pd-why">{d.why}</p>
        </div>
        <div className="pd-switch" role="group" aria-label={`${d.title}: show policy`}>
          {(["before", "after"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={side === s} onClick={() => setSide(s)}>
              {s === "before" ? "Before" : "After"}
            </button>
          ))}
        </div>
      </header>
      <div className="pd-panes">
        <Code json={d.before.json} other={d.after.json} mark="-" label={d.before.label} side="before" />
        <Code json={d.after.json} other={d.before.json} mark="+" label={d.after.label} side="after" />
      </div>
      <footer className="pd-foot">
        <span>
          <span className="text-zinc-500">Check</span> {d.verify}
        </span>
        <span className="text-zinc-500">{d.control}</span>
      </footer>
    </article>
  );
}

export function PolicyDiffs({ intro, items }: { intro: string; items: Diff[] }) {
  return (
    <div className="pds">
      <p className="pds-intro">{intro}</p>
      {items.map((d) => (
        <One key={d.title} d={d} />
      ))}
    </div>
  );
}
