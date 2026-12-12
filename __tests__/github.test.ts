import { buildActivity, parseContributionsHTML } from "@/lib/github";

function dayRange(from: string, n: number, counts: Record<string, number> = {}) {
  const out = [];
  const d = new Date(`${from}T00:00:00Z`);
  for (let i = 0; i < n; i++) {
    const date = d.toISOString().slice(0, 10);
    const count = counts[date] ?? 0;
    out.push({ date, count, level: count ? Math.min(4, Math.ceil(count / 10)) : 0 });
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

describe("parseContributionsHTML", () => {
  it("reads dates, levels and counts from GitHub's calendar markup", () => {
    const cells = dayRange("2025-12-07", 320)
      .map(
        (d, i) =>
          `<td tabindex="0" data-ix="${i}" style="width: 10px" data-date="${d.date}" id="c-${i}" data-level="${i === 1 ? 2 : 0}" role="gridcell"></td>`
      )
      .join("");
    const tips =
      `<tool-tip for="c-0">No contributions on December 7th.</tool-tip>` +
      `<tool-tip for="c-1">14 contributions on December 8th.</tool-tip>` +
      `<tool-tip for="c-2">1 contribution on December 9th.</tool-tip>`;
    const days = parseContributionsHTML(`<table>${cells}</table>${tips}`);
    expect(days).toHaveLength(320);
    expect(days[0]).toEqual({ date: "2025-12-07", count: 0, level: 0 });
    expect(days[1]).toEqual({ date: "2025-12-08", count: 14, level: 2 });
    expect(days[2].count).toBe(1);
  });

  it("rejects markup that doesn't look like a calendar", () => {
    expect(() => parseContributionsHTML("<html>rate limited</html>")).toThrow();
  });
});

describe("buildActivity", () => {
  const raw = dayRange("2025-12-07", 14, { "2025-12-08": 8, "2025-12-09": 3, "2025-12-10": 1, "2025-12-15": 44 });
  const a = buildActivity(raw, [["KapwaFi", "2025-12-09"], ["Old", "2020-01-01"]], "html", "2026-01-01T00:00:00Z");

  it("lays days out in Sunday-first weeks", () => {
    expect(a.weeks).toHaveLength(2);
    expect(a.weeks[0][0]?.date).toBe("2025-12-07"); // a Sunday
    expect(a.weeks[1][6]?.date).toBe("2025-12-20");
  });

  it("computes totals, streaks and the busiest day", () => {
    expect(a.total).toBe(56);
    expect(a.activeDays).toBe(4);
    expect(a.longestStreak).toBe(3);
    expect(a.busiest).toEqual({ date: "2025-12-15", count: 44 });
  });

  it("marks only repos created inside the window", () => {
    expect(a.weeks[0][2]?.repos).toEqual(["KapwaFi"]);
    expect(a.newRepoCount).toBe(1);
  });

  it("pads a partial first week with nulls", () => {
    const b = buildActivity(dayRange("2025-12-10", 10), [], "snapshot", "x"); // a Wednesday
    expect(b.weeks[0].slice(0, 3)).toEqual([null, null, null]);
    expect(b.weeks[0][3]?.date).toBe("2025-12-10");
  });
});

describe("getGitHubActivity fallbacks", () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
    delete process.env.GITHUB_TOKEN;
  });

  it("uses the saved snapshot when GitHub is unreachable", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("offline")) as unknown as typeof fetch;
    process.env.GITHUB_TOKEN = "test-token";
    const { getGitHubActivity } = await import("@/lib/github");
    const a = await getGitHubActivity();
    expect(a.source).toBe("snapshot");
    expect(a.total).toBeGreaterThan(0);
    expect(a.weeks.length).toBeGreaterThanOrEqual(52);
    // tried GraphQL (token set), then the HTML page, plus the repo list
    expect((global.fetch as jest.Mock).mock.calls.length).toBe(3);
  });

  it("falls back to the HTML calendar when GraphQL fails", async () => {
    const cells = Array.from({ length: 330 }, (_, i) => {
      const d = new Date(Date.UTC(2025, 11, 7 + i)).toISOString().slice(0, 10);
      return `<td data-date="${d}" id="c-${i}" data-level="0"></td>`;
    }).join("");
    // jsdom has no Response; a minimal stand-in is enough here.
    const reply = (body: string, status = 200) =>
      Promise.resolve({ ok: status < 400, status, text: async () => body, json: async () => JSON.parse(body) });
    global.fetch = jest.fn((url: string) => {
      if (String(url).includes("graphql")) return reply("nope", 502);
      if (String(url).includes("/contributions")) return reply(cells);
      return reply("[]");
    }) as unknown as typeof fetch;
    process.env.GITHUB_TOKEN = "test-token";
    const { getGitHubActivity } = await import("@/lib/github");
    const a = await getGitHubActivity();
    expect(a.source).toBe("html");
    expect(a.total).toBe(0);
  });
});
