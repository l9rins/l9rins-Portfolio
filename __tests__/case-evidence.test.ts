import { evidence, getEvidence } from "@/lib/case-evidence";
import { projects } from "@/lib/projects";

describe("case-study evidence", () => {
  it("exists for every project with a case study", () => {
    for (const p of projects) expect(getEvidence(p.slug)).toBeDefined();
  });

  it.each(Object.entries(evidence))("%s: every edge and group points at a real node", (_slug, ev) => {
    const ids = new Set(ev.architecture.columns.flat().map((n) => n.id));
    expect(ids.size).toBe(ev.architecture.columns.flat().length); // ids are unique
    for (const e of ev.architecture.edges) {
      expect(ids.has(e.from)).toBe(true);
      expect(ids.has(e.to)).toBe(true);
      expect(e.from).not.toBe(e.to);
    }
    for (const g of ev.architecture.groups ?? []) for (const n of g.nodes) expect(ids.has(n)).toBe(true);
  });

  it.each(Object.entries(evidence))("%s: a group frame never encloses a node outside it", (_slug, ev) => {
    const cols = ev.architecture.columns;
    const total = Math.max(...cols.map((c) => Math.max(c.length, ...c.map((n) => (n.row ?? -1) + 1))));
    const pos = new Map<string, { c: number; r: number }>();
    cols.forEach((col, c) => col.forEach((n, i) => pos.set(n.id, { c, r: n.row ?? (total - col.length) / 2 + i })));
    for (const g of ev.architecture.groups ?? []) {
      const ps = g.nodes.map((id) => pos.get(id)!);
      const [c0, c1] = [Math.min(...ps.map((p) => p.c)), Math.max(...ps.map((p) => p.c))];
      const [r0, r1] = [Math.min(...ps.map((p) => p.r)), Math.max(...ps.map((p) => p.r))];
      for (const [id, p] of pos) {
        if (g.nodes.includes(id)) continue;
        const inside = p.c >= c0 && p.c <= c1 && p.r >= r0 - 0.5 && p.r <= r1 + 0.5;
        expect({ id, inside }).toEqual({ id, inside: false });
      }
    }
  });

  it("threat models are honest: each lists at least one thing that is not fully handled", () => {
    for (const ev of Object.values(evidence)) {
      expect(ev.threats.items.some((t) => t.status !== "handled")).toBe(true);
    }
  });

  it("policy diffs are valid JSON IAM documents", () => {
    for (const ev of Object.values(evidence))
      for (const d of ev.policies?.items ?? []) {
        for (const side of [d.before, d.after]) {
          const doc = JSON.parse(side.json);
          expect(doc.Version).toBe("2012-10-17");
          expect(Array.isArray(doc.Statement)).toBe(true);
        }
        // the "after" never grants a wildcard action on a wildcard resource
        const after = JSON.parse(d.after.json);
        for (const st of after.Statement)
          if (st.Effect === "Allow") expect(st.Resource === "*" && String(st.Action).endsWith("*")).toBe(false);
      }
  });
});
