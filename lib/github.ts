import snapshot from "@/data/github-snapshot.json";

/**
 * GitHub activity for the contribution calendar.
 *
 * Sources, in order (each one only if the previous fails):
 *  1. GraphQL contributionsCollection, when GITHUB_TOKEN is set
 *     (a fine-grained token with no extra permissions is enough).
 *  2. The public contributions HTML github.com renders for every profile.
 *  3. data/github-snapshot.json, committed to the repo
 *     (refresh it with `npm run snapshot:github`).
 * Repo creation dates come from the public REST API, falling back to the
 * snapshot. Everything is cached by Next for REVALIDATE seconds.
 */

export const GITHUB_USER = "l9rins";
export const REVALIDATE = 21600; // 6 hours

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4; repos: string[] };
export type Source = "graphql" | "html" | "snapshot";

export type Activity = {
  weeks: (Day | null)[][]; // each week Sunday..Saturday; null pads the edges
  total: number;
  activeDays: number;
  longestStreak: number;
  busiest: { date: string; count: number } | null;
  newRepoCount: number;
  source: Source;
  updatedAt: string; // ISO
};

type RawDay = { date: string; count: number; level: number };

const TIMEOUT_MS = 5000;
const ua = { "User-Agent": "l9rins-portfolio" };

async function fromGraphQL(token: string): Promise<RawDay[]> {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...ua, Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: GITHUB_USER } }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) throw new Error(`GraphQL ${res.status}`);
  const json = await res.json();
  const weeks = json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!Array.isArray(weeks)) throw new Error("GraphQL: unexpected shape");
  const levels: Record<string, number> = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };
  return weeks.flatMap((w: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: levels[d.contributionLevel] ?? 0 }))
  );
}

/** Parses the calendar markup github.com serves at /users/:user/contributions. */
export function parseContributionsHTML(html: string): RawDay[] {
  const tips = new Map<string, string>();
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    tips.set(m[1], m[2].trim());
  }
  const days: RawDay[] = [];
  for (const m of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const tag = m[0];
    const date = /\bdata-date="([^"]+)"/.exec(tag)?.[1];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    const level = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? 0);
    if (!date) continue;
    const tip = (id && tips.get(id)) || "";
    const count = Number(/^(\d+) contributions?/.exec(tip)?.[1] ?? 0);
    days.push({ date, count, level });
  }
  if (days.length < 300) throw new Error(`HTML: only ${days.length} days parsed`);
  return days.sort((a, b) => (a.date < b.date ? -1 : 1));
}

async function fromHTML(): Promise<RawDay[]> {
  const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
    headers: { ...ua, Accept: "text/html" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) throw new Error(`HTML ${res.status}`);
  return parseContributionsHTML(await res.text());
}

function fromSnapshot(): RawDay[] {
  const byDate = new Map(snapshot.days.map(([date, count, level]) => [date as string, { count: count as number, level: level as number }]));
  const out: RawDay[] = [];
  for (let d = new Date(`${snapshot.from}T00:00:00Z`); d <= new Date(`${snapshot.to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
    const date = d.toISOString().slice(0, 10);
    const hit = byDate.get(date);
    out.push({ date, count: hit?.count ?? 0, level: hit?.level ?? 0 });
  }
  return out;
}

async function repoDates(): Promise<[string, string][]> {
  try {
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&type=owner&sort=created`, {
      headers: { ...ua, Accept: "application/vnd.github+json", ...(token ? { Authorization: `bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) throw new Error(`repos ${res.status}`);
    const repos: { name: string; created_at: string; fork: boolean }[] = await res.json();
    return repos.filter((r) => !r.fork).map((r) => [r.name, r.created_at.slice(0, 10)]);
  } catch {
    return snapshot.repos as [string, string][];
  }
}

/** Pure: turns a list of days into the calendar model. Exported for tests. */
export function buildActivity(raw: RawDay[], repos: [string, string][], source: Source, updatedAt: string): Activity {
  const reposByDate = new Map<string, string[]>();
  for (const [name, date] of repos) reposByDate.set(date, [...(reposByDate.get(date) ?? []), name]);

  const days: Day[] = raw.map((d) => ({
    date: d.date,
    count: d.count,
    level: Math.max(0, Math.min(4, d.level)) as Day["level"],
    repos: reposByDate.get(d.date) ?? [],
  }));

  const weeks: (Day | null)[][] = [];
  let week: (Day | null)[] = [];
  if (days.length) {
    const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    week = Array(firstDow).fill(null);
  }
  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push([...week, ...Array(7 - week.length).fill(null)]);

  let total = 0;
  let activeDays = 0;
  let streak = 0;
  let longestStreak = 0;
  let busiest: Activity["busiest"] = null;
  for (const d of days) {
    total += d.count;
    if (d.count > 0) {
      activeDays++;
      streak++;
      longestStreak = Math.max(longestStreak, streak);
      if (!busiest || d.count > busiest.count) busiest = { date: d.date, count: d.count };
    } else {
      streak = 0;
    }
  }

  return {
    weeks,
    total,
    activeDays,
    longestStreak,
    busiest,
    newRepoCount: days.reduce((n, d) => n + d.repos.length, 0),
    source,
    updatedAt,
  };
}

export async function getGitHubActivity(): Promise<Activity> {
  const reposPromise = repoDates();
  let raw: RawDay[] | null = null;
  let source: Source = "snapshot";

  const token = process.env.GITHUB_TOKEN;
  if (token) {
    try {
      raw = await fromGraphQL(token);
      source = "graphql";
    } catch {
      raw = null;
    }
  }
  if (!raw) {
    try {
      raw = await fromHTML();
      source = "html";
    } catch {
      raw = null;
    }
  }
  if (!raw) raw = fromSnapshot();

  const updatedAt = source === "snapshot" ? snapshot.fetchedAt : new Date().toISOString();
  return buildActivity(raw, await reposPromise, source, updatedAt);
}
