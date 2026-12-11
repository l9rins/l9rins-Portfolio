// Refreshes data/github-snapshot.json, the offline fallback for the GitHub
// contribution calendar. Run with `npm run snapshot:github`.
// Uses GITHUB_TOKEN when set (GraphQL), otherwise the public contributions
// page. Leaves the existing snapshot untouched if anything fails.
import { readFile, writeFile } from "node:fs/promises";

const USER = "l9rins";
const FILE = new URL("../data/github-snapshot.json", import.meta.url);
const headers = { "User-Agent": "l9rins-portfolio" };

async function calendarFromHTML() {
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers })).text();
  const tips = new Map([...html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)].map((m) => [m[1], m[2].trim()]));
  return [...html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)]
    .map(({ 0: tag }) => {
      const date = /\bdata-date="([^"]+)"/.exec(tag)[1];
      const id = /\bid="([^"]+)"/.exec(tag)?.[1];
      const level = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? 0);
      const count = Number(/^(\d+) contributions?/.exec(tips.get(id) ?? "")?.[1] ?? 0);
      return [date, count, level];
    })
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

async function calendarFromGraphQL(token) {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers, Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: USER } }),
  });
  const json = await res.json();
  const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  return json.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => [d.date, d.contributionCount, levels[d.contributionLevel] ?? 0]);
}

try {
  const token = process.env.GITHUB_TOKEN;
  const all = token ? await calendarFromGraphQL(token) : await calendarFromHTML();
  if (all.length < 300) throw new Error(`only ${all.length} days`);
  const repos = await (await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner&sort=created`, { headers })).json();
  const next = {
    user: USER,
    fetchedAt: new Date().toISOString(),
    from: all[0][0],
    to: all[all.length - 1][0],
    days: all.filter((d) => d[1] > 0),
    repos: repos.filter((r) => !r.fork).map((r) => [r.name, r.created_at.slice(0, 10)]),
  };
  await writeFile(FILE, JSON.stringify(next, null, 2) + "\n");
  console.log(`Snapshot updated: ${next.days.length} active days, ${next.repos.length} repos.`);
} catch (err) {
  JSON.parse(await readFile(FILE, "utf8")); // existing snapshot must still be valid
  console.warn(`Snapshot not updated (${err.message}); keeping the existing one.`);
}
