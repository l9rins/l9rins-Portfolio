import type { ArchEdge, ArchNode, Architecture } from "@/lib/case-evidence";

/**
 * A system diagram drawn from data: columns of nodes joined by curved edges.
 * Two drawings of the same graph: left to right on wide screens, top to
 * bottom on phones, so neither is a squeezed copy of the other. Pure SVG,
 * no client JS; the only motion is a slow dash drifting along live edges
 * (off under reduced motion).
 */

type Placed = ArchNode & { x: number; y: number; w: number; h: number; col: number };

const MONO = 6.25; // average advance of 10px Geist Mono, px per character
const SANS = 6.9; // 11.5px Geist semibold

function wrap(text: string, maxChars: number, maxLines = 2): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, "") + "…";
    return kept;
  }
  return lines;
}

function slots(columns: ArchNode[][]) {
  return Math.max(...columns.map((c) => Math.max(c.length, ...c.map((n) => (n.row ?? -1) + 1))));
}

/** Where a node sits along the cross axis: pinned rows win, otherwise the column is centred. */
function slotOf(col: ArchNode[], i: number, total: number) {
  const n = col[i];
  if (n.row !== undefined) return n.row;
  return (total - col.length) / 2 + i;
}

function layout(a: Architecture, dir: "wide" | "tall") {
  const total = slots(a.columns);
  const n = a.columns.length;
  const placed: Placed[] = [];
  let W: number, H: number;

  if (dir === "wide") {
    W = 1040;
    const pad = 14;
    const nodeW = Math.min(176, (W - pad * 2 - (n - 1) * 54) / n);
    const nodeH = 64;
    const gapY = 26;
    const top = a.groups?.length ? 34 : 14;
    H = top + total * nodeH + (total - 1) * gapY + 18;
    const step = n > 1 ? (W - pad * 2 - nodeW) / (n - 1) : 0;
    a.columns.forEach((col, ci) =>
      col.forEach((node, i) => {
        const s = slotOf(col, i, total);
        placed.push({ ...node, col: ci, w: nodeW, h: nodeH, x: pad + ci * step, y: top + s * (nodeH + gapY) });
      })
    );
  } else {
    W = 360;
    const pad = 4;
    const gapX = 10;
    const nodeW = (W - pad * 2 - (total - 1) * gapX) / total;
    const nodeH = total >= 3 ? 64 : 58;
    const gapY = 46;
    const top = 8;
    H = top + n * nodeH + (n - 1) * gapY + (a.groups?.length ? 30 : 16);
    a.columns.forEach((col, ci) =>
      col.forEach((node, i) => {
        const s = slotOf(col, i, total);
        placed.push({ ...node, col: ci, w: nodeW, h: nodeH, x: pad + s * (nodeW + gapX), y: top + ci * (nodeH + gapY) });
      })
    );
  }
  return { placed, W, H, total };
}

function edgePath(a: Placed, b: Placed, dir: "wide" | "tall") {
  if (dir === "wide") {
    const fwd = b.col > a.col;
    const x1 = fwd ? a.x + a.w : a.x;
    const x2 = fwd ? b.x : b.x + b.w;
    const y1 = a.y + a.h / 2;
    const y2 = b.y + b.h / 2;
    const d = Math.max(28, Math.abs(x2 - x1) * 0.5) * (fwd ? 1 : -1);
    return { d: `M${x1} ${y1} C${x1 + d} ${y1} ${x2 - d} ${y2} ${x2} ${y2}`, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 };
  }
  const fwd = b.col > a.col;
  const y1 = fwd ? a.y + a.h : a.y;
  const y2 = fwd ? b.y : b.y + b.h;
  const x1 = a.x + a.w / 2;
  const x2 = b.x + b.w / 2;
  const d = Math.max(20, Math.abs(y2 - y1) * 0.5) * (fwd ? 1 : -1);
  return { d: `M${x1} ${y1} C${x1} ${y1 + d} ${x2} ${y2 - d} ${x2} ${y2}`, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 };
}

function Node({ n, dir, compact }: { n: Placed; dir: "wide" | "tall"; compact: boolean }) {
  const kind = n.kind ?? "core";
  const labelChars = Math.floor((n.w - 18) / SANS);
  const subChars = Math.floor((n.w - 18) / MONO);
  const label = wrap(n.label, labelChars, 2);
  // A subtitle is shown whole or not at all: a clipped "redis-cli…" says nothing.
  const subLines = n.sub ? wrap(n.sub, subChars, 99) : [];
  const subMax = compact ? (label.length > 1 ? 0 : 1) : 2;
  const sub = subLines.length && subLines.length <= subMax ? subLines : [];
  const lineH = 13;
  const subH = 11.5;
  const block = label.length * lineH + (sub.length ? 4 + sub.length * subH : 0);
  const y0 = n.y + (n.h - block) / 2 + 10;
  const cx = n.x + 10;
  return (
    <g className={`arch-node arch-${kind}`}>
      <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={7} />
      {kind === "actor" && <circle cx={n.x + n.w - 10} cy={n.y + 10} r={2.4} className="arch-pip" />}
      {kind === "store" && <rect x={n.x} y={n.y + 12} width={2} height={n.h - 24} className="arch-pip" />}
      {label.map((l, i) => (
        <text key={i} x={cx} y={y0 + i * lineH} className="arch-label">
          {l}
        </text>
      ))}
      {sub.map((l, i) => (
        <text key={`s${i}`} x={cx} y={y0 + label.length * lineH + 4 + i * subH} className="arch-sub">
          {l}
        </text>
      ))}
      {dir === "wide" && (kind === "planned" || kind === "optional") && (
        <text x={n.x + n.w - 8} y={n.y + n.h - 8} textAnchor="end" className="arch-tag">
          {kind}
        </text>
      )}
    </g>
  );
}

function Drawing({ a, dir, id, numbered }: { a: Architecture; dir: "wide" | "tall"; id: string; numbered: Map<string, number> }) {
  const { placed, W, H, total } = layout(a, dir);
  const byId = new Map(placed.map((p) => [p.id, p]));
  const marker = `${id}-${dir}-arrow`;
  const compact = dir === "tall" && total >= 3;

  const edges = a.edges
    .map((e: ArchEdge) => {
      const from = byId.get(e.from);
      const to = byId.get(e.to);
      if (!from || !to) return null;
      return { e, ...edgePath(from, to, dir) };
    })
    .filter(Boolean) as { e: ArchEdge; d: string; mx: number; my: number }[];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`arch-svg arch-${dir}`}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1 L7 4 L1 7" className="arch-arrow" />
        </marker>
      </defs>

      {a.groups?.map((g) => {
        const ns = g.nodes.map((nid) => byId.get(nid)).filter(Boolean) as Placed[];
        if (!ns.length) return null;
        const p = 9;
        const x = Math.min(...ns.map((n) => n.x)) - p;
        // Wide: label on top. Tall: edges arrive from above, so the label sits at the bottom.
        const tall = dir === "tall";
        const y = Math.min(...ns.map((n) => n.y)) - p - (tall ? 0 : 16);
        const x2 = Math.max(...ns.map((n) => n.x + n.w)) + p;
        const y2 = Math.max(...ns.map((n) => n.y + n.h)) + p + (tall ? 16 : 0);
        const maxChars = Math.floor((x2 - x - 16) / MONO);
        const label = g.label.length > maxChars ? g.label.slice(0, maxChars - 1).replace(/\s*\S*$/, "") + "…" : g.label;
        return (
          <g key={g.label} className="arch-group">
            <rect x={x} y={y} width={x2 - x} height={y2 - y} rx={11} />
            <text x={x + 10} y={tall ? y2 - 7 : y + 13} className="arch-group-label">
              {label}
            </text>
          </g>
        );
      })}

      {edges.map(({ e, d }) => (
        <g key={`${e.from}-${e.to}`} className={e.dashed ? "arch-edge arch-edge-dashed" : "arch-edge"}>
          <path d={d} className="arch-line" markerEnd={`url(#${marker})`} />
          {!e.dashed && <path d={d} className="arch-flow" />}
        </g>
      ))}

      {placed.map((n) => (
        <Node key={n.id} n={n} dir={dir} compact={compact} />
      ))}

      {edges.map(({ e, mx, my }) => {
        const num = numbered.get(`${e.from}-${e.to}`);
        return num ? (
          <g key={`l-${e.from}-${e.to}`} className="arch-mark">
            <circle cx={mx} cy={my} r={8} />
            <text x={mx} y={my + 3.3} textAnchor="middle">
              {num}
            </text>
          </g>
        ) : null;
      })}
    </svg>
  );
}

export function ArchDiagram({ a, id }: { a: Architecture; id: string }) {
  const names = new Map(a.columns.flat().map((n) => [n.id, n.label]));
  const labelled = a.edges.filter((e) => e.label);
  const numbered = new Map(labelled.map((e, i) => [`${e.from}-${e.to}`, i + 1]));
  return (
    <figure className="arch">
      <div className="arch-frame">
        <Drawing a={a} dir="wide" id={id} numbered={numbered} />
        <Drawing a={a} dir="tall" id={id} numbered={numbered} />
      </div>
      {/* The key to the numbered edges; also the whole graph as text for screen readers */}
      <ol className="arch-key">
        {labelled.map((e, i) => (
          <li key={`${e.from}-${e.to}`}>
            <span className="arch-key-n" aria-hidden="true">{i + 1}</span>
            <span>
              <span className="text-white">{e.label}</span>
              <span className="arch-key-path">
                {names.get(e.from)} → {names.get(e.to)}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <ul className="sr-only">
        {a.edges.filter((e) => !e.label).map((e) => (
          <li key={`${e.from}-${e.to}`}>
            {names.get(e.from)} to {names.get(e.to)}
            {e.dashed ? " (optional or planned)" : ""}
          </li>
        ))}
      </ul>
      <figcaption className="arch-caption">
        <p>{a.caption}</p>
        <p className="arch-source">From {a.source}</p>
      </figcaption>
    </figure>
  );
}
