import { SITE } from "@/lib/site";

/**
 * Every public repository, by year, for the project index under the work
 * grid. Taglines are short rewrites of each repo's own GitHub description;
 * languages and years come from GitHub (checked Dec 2026). The four featured
 * projects open their case study; the rest open the repo (and a live link
 * where the repo lists one).
 */
export type ArchiveEntry = {
  name: string;
  repo: string;
  year: number;
  tagline: string;
  lang: string;
  live?: string;
  caseStudy?: string; // slug of a case study
  cover?: string; // preview image for featured projects
  fork?: boolean;
};

export const archive: ArchiveEntry[] = [
  { name: "LaunchUp Enhanced", repo: "LaunchUp-Enhanced", year: 2026, lang: "TypeScript", fork: true, live: "https://launchup.vercel.app", tagline: "A startup-readiness evaluator, extended with bias correction, fewer hallucinations and document uploads" },
  { name: "Tickle My Pickle Club", repo: "Tickle-My-Pickle-Club", year: 2026, lang: "CSS", live: "https://tickle-my-pickle-club.vercel.app", tagline: "Landing page for a friends-only pickleball club, with scroll-driven animation" },
  { name: "KapwaFi", repo: "KapwaFi", year: 2026, lang: "TypeScript", caseStudy: "kapwafi", cover: "/work/kapwafi-reel-cover.webp", tagline: "Community micro-lending on Stellar, backed by peer vouching instead of collateral" },
  { name: "AWS Cloud Sec Advisor", repo: "AWS-Cloud-Security-Policy-Advisor", year: 2026, lang: "PartyRock", caseStudy: "aws-cloud-sec-advisor", cover: "/work/aws-cloud-sec-advisor-reel-cover.webp", tagline: "Describe your AWS stack, get a prioritized security plan and copy-paste fixes" },
  { name: "SecurCoach AI", repo: "SecurCoachAI", year: 2026, lang: "Python", caseStudy: "securcoachai", cover: "/work/securcoachai-reel-cover.webp", tagline: "A security coach: streaming chat, verified quizzes and hands-on labs" },
  { name: "Epoch", repo: "Epoch", year: 2026, lang: "Python", tagline: "A predictive intelligence engine for NBA games" },
  { name: "Facebook Media Bookmarks Downloader", repo: "Facebook-Media-Bookmarks-Downloader", year: 2026, lang: "Python", tagline: "Archives the videos in your own Facebook Saved list" },
  { name: "TradeMate CRM", repo: "TradeMate-CRM", year: 2026, lang: "JavaScript", live: "https://trademate-crm.vercel.app", tagline: "A CRM for tradespeople and contractors, replacing spreadsheets and paper notes" },
  { name: "Resume Ranker Pro", repo: "Resume-Ranker-Pro", year: 2026, lang: "Python", tagline: "Hybrid AI scoring for candidate evaluation" },
  { name: "Heart Disease Prediction", repo: "Heart-Disease-Prediction-E2E", year: 2026, lang: "TypeScript", tagline: "Machine-learning risk prediction trained on the UCI Cleveland dataset" },
  { name: "SutoyDB", repo: "SutoyDB", year: 2026, lang: "Java", caseStudy: "sutoydb", cover: "/work/sutoydb-reel-cover.webp", tagline: "A Redis-compatible key-value store, built from scratch on Java 21 virtual threads" },
  { name: "This portfolio", repo: "l9rins-Portfolio", year: 2026, lang: "TypeScript", live: "https://l9rins-portfolio.vercel.app", tagline: "The site you're on: Next.js, a live dither field and security headers by default" },
  { name: "Foiné", repo: "Foine", year: 2025, lang: "JavaScript", live: "https://foine-nine.vercel.app", tagline: "Pinterest-style visual discovery, built with Spring Boot and React" },
  { name: "LedgerLift", repo: "LedgerLift", year: 2025, lang: "Python", tagline: "Checks accounting ledgers for balance and errors, then fixes them in one click" },
  { name: "My Creative Blog", repo: "My-Creative-Blog", year: 2025, lang: "HTML", live: "https://l9rins.github.io/My-Creative-Blog/", tagline: "Essays, poetry and video, hand-built in HTML and JavaScript" },
  { name: "Jack 'n' Poy", repo: "JackNPoyGUI", year: 2025, lang: "Java", tagline: "Filipino rock-paper-scissors as a Java Swing desktop game" },
  { name: "Simple To-Do List", repo: "Simple-To-Do-List", year: 2025, lang: "Java", tagline: "A first Java console app for tracking 2025 goals" },
  { name: "Profile README", repo: "l9rins", year: 2024, lang: "Python", tagline: "Hand-built animated SVG cards for my GitHub profile, from one Python script" },
];

export const repoUrl = (repo: string) => `${SITE.github}/${repo}`;

/** The index under the work grid: everything except the featured case studies (already above it). */
export const indexEntries = archive.filter((a) => !a.caseStudy);

export function archiveByYear(list: ArchiveEntry[] = indexEntries) {
  const years = [...new Set(list.map((a) => a.year))].sort((a, b) => b - a);
  return years.map((year) => ({ year, items: list.filter((a) => a.year === year) }));
}
