import { getGitHubActivity, GITHUB_USER } from "@/lib/github";
import { ContributionGrid } from "@/components/github/ContributionGrid";
import { SectionIndex } from "@/components/ui/SectionIndex";

const fmtDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Server component: fetches (cached 6h) and renders the activity section. */
export async function GitHubActivity() {
  const a = await getGitHubActivity();
  const busiest = a.busiest ? `${a.busiest.count} on ${fmtDay.format(new Date(`${a.busiest.date}T00:00:00Z`))}` : "none yet";
  const updated = fmtDay.format(new Date(a.updatedAt));

  return (
    <section id="activity" aria-labelledby="activity-title" className="relative z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="sec-head">
          <SectionIndex id="activity" />
          <h2 id="activity-title" className="sec-title text-white mb-2">
            GitHub activity
          </h2>
          <p className="text-zinc-400 text-xs leading-relaxed max-w-md">
            Every contribution to{" "}
            <a
              href={`https://github.com/${GITHUB_USER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="u-link text-white font-medium"
            >
              @{GITHUB_USER}
            </a>{" "}
            over the last 12 months. <span className="hint-key">Pick a day, or use the arrow keys to move between days.</span><span className="hint-touch">Tap a day to see its contributions.</span>
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-x-4 md:gap-x-6 gap-y-1 font-mono text-[11px] tabular-nums">
          <div>
            <dt className="text-zinc-500">Contributions</dt>
            <dd className="text-white text-sm">{a.total.toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">Longest streak</dt>
            <dd className="text-white text-sm">
              {a.longestStreak} {a.longestStreak === 1 ? "day" : "days"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Busiest day</dt>
            <dd className="text-white text-sm">{busiest}</dd>
          </div>
        </dl>
      </div>

      <ContributionGrid weeks={a.weeks} />

      <p className="mt-3 font-mono text-[11px] text-zinc-500">
        {a.source === "snapshot" ? `Saved copy from ${updated}; GitHub didn't respond.` : `Updated ${updated}. Refreshes every 6 hours.`}
      </p>
    </section>
  );
}
