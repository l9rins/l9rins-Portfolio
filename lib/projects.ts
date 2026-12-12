/**
 * Projects shown on the home page and on /work/[slug].
 * Media is local (public/work): no remote image host to wait on, and every
 * cover belongs to its project instead of a stock photo.
 */
export type Project = {
  id: number;
  slug: string;
  title: string;
  /** One-line positioning used on the case-study page and in metadata. */
  tagline: string;
  description: string;
  tech: string[];
  tags: string[];
  image: string;
  /** Poster for the video: its first frame, so play starts without a jump. */
  poster?: string;
  video: string;
  /** Frames from the video for the case-study filmstrip (seconds + image). */
  chapters?: { t: number; src: string }[];
  link: string;
  github?: string;
  /** owner/name on GitHub, for live repo facts on the case-study page. */
  repo: string;
  stats?: { label: string; value: string }[];
  color: string;
};

export const projects: Project[] = [
  {
    id: 1,
    slug: "kapwafi",
    title: "KapwaFi",
    tagline: "Community lending on Stellar. APAC Demo Day winner.",
    description: "Blockchain hackathon project — decentralized on-chain lending platform built on Stellar. APAC Demo Day winner, connecting community finance to DeFi infrastructure.",
    tech: ["TypeScript", "Stellar SDK", "Blockchain", "React"],
    tags: ["Blockchain"],
    // The reel (public/work/kapwafi-reel.mp4) is rendered from a scripted,
    // frame-exact HTML timeline; the earlier film is still at /kapwafi.mp4.
    image: "/work/kapwafi-reel-cover.webp",
    poster: "/work/kapwafi-reel-cover.webp",
    video: "/work/kapwafi-reel.mp4",
    chapters: [0.8, 2.6, 4.7, 6.7, 9.3].map((t) => ({ t, src: `/work/kapwafi/reel-${String(t).replace(".", "_")}.webp` })),
    link: "https://github.com/l9rins/kapwafi",
    github: "https://github.com/l9rins/kapwafi",
    repo: "l9rins/kapwafi",
    stats: [
      { label: "Platform", value: "Stellar" },
      { label: "Event", value: "APAC Week" },
      { label: "Type", value: "DeFi" },
    ],
    color: "#ffffff",
  },
  {
    id: 2,
    slug: "sutoydb",
    title: "SutoyDB",
    tagline: "A Redis-compatible key-value store, written from scratch in Java.",
    description: "Redis-compatible in-memory key-value store built from scratch using Java Virtual Threads. High-performance concurrent data structure server.",
    tech: ["Java", "Virtual Threads", "Redis Protocol", "Networking"],
    tags: ["Infrastructure"],
    // Reel rendered from a scripted, frame-exact HTML timeline (brand + motion made for this project).
    image: "/work/sutoydb-reel-cover.webp",
    poster: "/work/sutoydb-reel-cover.webp",
    video: "/work/sutoydb-reel.mp4",
    chapters: [0.5, 3.9, 4.7, 6.7, 9.3].map((t) => ({ t, src: `/work/sutoydb/reel-${String(t).replace(".", "_")}.webp` })),
    link: "https://github.com/l9rins/SutoyDB",
    github: "https://github.com/l9rins/SutoyDB",
    repo: "l9rins/SutoyDB",
    stats: [
      { label: "Concurrency", value: "Virtual Threads" },
      { label: "Protocol", value: "Redis" },
      { label: "Language", value: "Java" },
    ],
    color: "#ffffff",
  },
  {
    id: 3,
    slug: "aws-cloud-sec-advisor",
    title: "AWS Cloud Sec Advisor",
    tagline: "Analyses AWS configurations and generates compliance policies with Claude.",
    description: "AI-powered cloud security assistant — analyzes AWS configurations and generates compliance policies using Anthropic's Claude API.",
    tech: ["Python", "AWS", "Anthropic API", "Security"],
    tags: ["Security", "AI/ML"],
    // Reel rendered from a scripted, frame-exact HTML timeline (brand + motion made for this project).
    image: "/work/aws-cloud-sec-advisor-reel-cover.webp",
    poster: "/work/aws-cloud-sec-advisor-reel-cover.webp",
    video: "/work/aws-cloud-sec-advisor-reel.mp4",
    chapters: [0.6, 3.9, 4.9, 6.7, 9.3].map((t) => ({ t, src: `/work/aws-cloud-sec-advisor/reel-${String(t).replace(".", "_")}.webp` })),
    link: "https://github.com/l9rins/aws-cloud-security-policy-advisor",
    github: "https://github.com/l9rins/aws-cloud-security-policy-advisor",
    repo: "l9rins/aws-cloud-security-policy-advisor",
    stats: [
      { label: "AI", value: "Claude API" },
      { label: "Cloud", value: "AWS" },
      { label: "Focus", value: "Compliance" },
    ],
    color: "#ffffff",
  },
  {
    id: 4,
    slug: "securcoachai",
    title: "SecurCoachAI",
    tagline: "An AI coach for threat detection and security fundamentals.",
    description: "Interactive cybersecurity learning platform — AI-powered coaching system for threat detection and security best practices training.",
    tech: ["Python", "Streamlit", "AI/ML", "Cybersecurity"],
    tags: ["Security", "AI/ML"],
    // Reel rendered from a scripted, frame-exact HTML timeline (brand + motion made for this project).
    image: "/work/securcoachai-reel-cover.webp",
    poster: "/work/securcoachai-reel-cover.webp",
    video: "/work/securcoachai-reel.mp4",
    chapters: [0.9, 3.9, 4.9, 6.7, 9.3].map((t) => ({ t, src: `/work/securcoachai/reel-${String(t).replace(".", "_")}.webp` })),
    link: "https://github.com/l9rins/SecurCoachAI",
    github: "https://github.com/l9rins/SecurCoachAI",
    repo: "l9rins/SecurCoachAI",
    stats: [
      { label: "Platform", value: "Streamlit" },
      { label: "Domain", value: "Security" },
      { label: "Type", value: "AI Coach" },
    ],
    color: "#ffffff",
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** Neighbours for prev/next navigation, wrapping around. */
export function getNeighbours(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n], index: i };
}

/** "01" … "04" */
export const pad2 = (n: number) => String(n).padStart(2, "0");
