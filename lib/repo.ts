import { REVALIDATE } from "@/lib/github";

/**
 * Live facts about a project's repository for its case-study page:
 * dates, stars and the language breakdown, straight from the GitHub REST API
 * (cached by Next for REVALIDATE seconds). Returns null when GitHub doesn't
 * answer, and the page simply leaves the panel out. Nothing is made up.
 */
export type RepoFacts = {
  description: string | null;
  createdAt: string;
  pushedAt: string;
  stars: number;
  homepage: string | null;
  languages: { name: string; share: number }[]; // share 0..1, largest first
};

const TIMEOUT_MS = 5000;

async function gh<T>(path: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      "User-Agent": "l9rins-portfolio",
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  return res.json() as Promise<T>;
}

/** Pure: bytes per language → sorted shares, small ones folded into "Other". Exported for tests. */
export function toShares(bytes: Record<string, number>, max = 4): RepoFacts["languages"] {
  const total = Object.values(bytes).reduce((a, b) => a + b, 0);
  if (!total) return [];
  const sorted = Object.entries(bytes)
    .map(([name, b]) => ({ name, share: b / total }))
    .sort((a, b) => b.share - a.share);
  if (sorted.length <= max) return sorted;
  const head = sorted.slice(0, max - 1);
  const rest = sorted.slice(max - 1).reduce((a, l) => a + l.share, 0);
  return [...head, { name: "Other", share: rest }];
}

export async function getRepoFacts(repo: string): Promise<RepoFacts | null> {
  try {
    const [meta, langs] = await Promise.all([
      gh<{ description: string | null; created_at: string; pushed_at: string; stargazers_count: number; homepage: string | null }>(`/repos/${repo}`),
      gh<Record<string, number>>(`/repos/${repo}/languages`).catch(() => ({})),
    ]);
    return {
      description: meta.description,
      createdAt: meta.created_at,
      pushedAt: meta.pushed_at,
      stars: meta.stargazers_count,
      homepage: meta.homepage || null,
      languages: toShares(langs),
    };
  } catch {
    return null;
  }
}
