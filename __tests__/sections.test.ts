import { overlapFor, fmtHour } from "@/components/contact/TimeOverlap";
import { archive, archiveByYear, indexEntries } from "@/lib/archive";
import { projects } from "@/lib/projects";

describe("time overlap with Cebu (UTC+8, 9 AM to 6 PM both sides)", () => {
  it("same zone: identical days", () => {
    expect(overlapFor(8)).toEqual({ diff: 0, overlap: [9, 18], replyAt: 9 });
  });
  it("Berlin in winter (UTC+1): Mark is 7h ahead, overlap 9-11 AM Berlin", () => {
    const r = overlapFor(1);
    expect(r.diff).toBe(7);
    expect(r.overlap).toEqual([9, 11]);
  });
  it("Tokyo (UTC+9): Mark is 1h behind, overlap 10 AM-6 PM Tokyo", () => {
    expect(overlapFor(9).overlap).toEqual([10, 18]);
  });
  it("New York (UTC-5): no overlap, Mark starts at 8 PM New York time", () => {
    const r = overlapFor(-5);
    expect(r.overlap).toBeNull();
    expect(fmtHour(r.replyAt)).toBe("8 PM");
  });
  it("half-hour zones format cleanly (India, UTC+5:30)", () => {
    const r = overlapFor(5.5);
    expect(r.overlap).toEqual([9, 15.5]); // Mark's 9-6 is 6:30 AM-3:30 PM in India
    expect(fmtHour(15.5)).toBe("3:30 PM");
  });
});

describe("project index", () => {
  it("groups newest year first and keeps every entry", () => {
    const groups = archiveByYear();
    expect(groups.map((g) => g.year)).toEqual([...groups.map((g) => g.year)].sort((a, b) => b - a));
    expect(groups.reduce((n, g) => n + g.items.length, 0)).toBe(indexEntries.length);
    // the featured case studies sit above the index, not in it
    expect(indexEntries.some((a) => a.caseStudy)).toBe(false);
  });
  it("links every case study to a real project page with a cover", () => {
    for (const a of archive.filter((x) => x.caseStudy)) {
      expect(projects.some((p) => p.slug === a.caseStudy)).toBe(true);
      expect(a.cover).toMatch(/^\/work\/.+\.webp$/);
    }
  });
});
