import { GITHUB_USER } from "@/lib/github";
import { Since } from "@/components/contact/Since";

/**
 * "Last push to l9rins-Portfolio, 2h ago": the most recent push in Mark's
 * public GitHub events (REST, cached 30 minutes). Renders nothing if GitHub
 * doesn't answer, so the page never shows a made-up status.
 */
type GhEvent = { type: string; repo: { name: string }; created_at: string };

async function latestPush(): Promise<{ repo: string; at: string } | null> {
  try {
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=30`, {
      headers: {
        "User-Agent": "l9rins-portfolio",
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 1800 },
    });
    if (!res.ok) return null;
    const events: GhEvent[] = await res.json();
    const own = events.find((e) => (e.type === "PushEvent" || e.type === "PullRequestEvent" || e.type === "CreateEvent") && e.repo.name.startsWith(`${GITHUB_USER}/`));
    return own ? { repo: own.repo.name.split("/")[1], at: own.created_at } : null;
  } catch {
    return null;
  }
}

export async function LiveStatus() {
  const push = await latestPush();
  if (!push) return null;
  return (
    <p className="live-status font-mono">
      <span className="live-dot" aria-hidden="true" />
      Last commit to{" "}
      <a href={`https://github.com/${GITHUB_USER}/${push.repo}`} target="_blank" rel="noopener noreferrer" className="u-link text-zinc-200 hover:text-white">
        {push.repo}
      </a>
      , <Since iso={push.at} />
    </p>
  );
}
