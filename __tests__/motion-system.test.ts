import { toShares } from "@/lib/repo";
import { getNeighbours, getProject, pad2, projects } from "@/lib/projects";
import { SECTIONS, sectionIndex } from "@/lib/sections";
import { PAGE_VT, cardVT, mediaVT, titleVT } from "@/lib/transitions";

describe("toShares", () => {
  it("sorts languages by size and sums to 1", () => {
    const s = toShares({ CSS: 10, TypeScript: 80, HTML: 10 });
    expect(s.map((l) => l.name)).toEqual(["TypeScript", "CSS", "HTML"]);
    expect(s.reduce((a, l) => a + l.share, 0)).toBeCloseTo(1);
  });
  it("folds the long tail into Other", () => {
    const s = toShares({ A: 50, B: 20, C: 15, D: 10, E: 5 }, 4);
    expect(s).toHaveLength(4);
    expect(s[3].name).toBe("Other");
    expect(s[3].share).toBeCloseTo(0.15);
  });
  it("returns nothing for an empty repo", () => {
    expect(toShares({})).toEqual([]);
  });
});

describe("projects", () => {
  it("have unique slugs and local media", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of projects) expect(p.image.startsWith("/")).toBe(true);
  });
  it("wrap around for prev/next", () => {
    const first = projects[0].slug;
    const last = projects[projects.length - 1].slug;
    expect(getNeighbours(first).prev.slug).toBe(last);
    expect(getNeighbours(last).next.slug).toBe(first);
    expect(getProject("nope")).toBeUndefined();
    expect(pad2(3)).toBe("03");
  });
});

describe("sections", () => {
  it("number in page order", () => {
    expect(sectionIndex("work")).toEqual({ n: "01", total: pad2(SECTIONS.length), label: "Work" });
    expect(sectionIndex("services").n).toBe("04");
    expect(sectionIndex("contact").n).toBe(pad2(SECTIONS.length));
  });
});

describe("view transition presets", () => {
  it("give every shared element a unique, slug-based name", () => {
    const names = projects.flatMap((p) => [mediaVT(p.slug).name, titleVT(p.slug).name, cardVT(p.slug).name]);
    expect(new Set(names).size).toBe(names.length);
  });
  it("animate page content per direction and never on in-page updates", () => {
    expect(PAGE_VT.update).toBe("none");
    expect(PAGE_VT.enter["nav-forward"]).toBe("page-in-forward");
    expect(PAGE_VT.exit["nav-back"]).toBe("page-out-back");
  });
});
