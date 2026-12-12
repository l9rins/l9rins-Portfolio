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
    tagline: "Group microlending on Stellar. Demo Day finalist, APAC Stellar Hackathon.",
    description: "Group microlending on Stellar: groups of four to eight pool funds and build a portable reputation, and peer vouching replaces collateral. A testnet prototype, and a Demo Day finalist at the APAC Stellar Hackathon.",
    tech: ["Rust", "Soroban", "TypeScript", "Stellar"],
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
      { label: "Result", value: "Demo Day finalist" },
      { label: "Contracts", value: "Soroban" },
    ],
    color: "#ffffff",
  },
  {
    id: 2,
    slug: "sutoydb",
    title: "SutoyDB",
    tagline: "A Redis-compatible key-value store, written from scratch in Java.",
    description: "A Redis-compatible in-memory key-value store, written from scratch on Java 21 virtual threads: the RESP protocol, key expiry and an append-only log, with no dependencies.",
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
    tagline: "Describe your AWS setup, get a prioritized security plan with copy-paste fixes.",
    description: "Describe your AWS setup and get a prioritized security plan: least-privilege IAM policies, encryption and checklists mapped to CIS and SOC 2, with copy-paste fixes. Built on AWS PartyRock.",
    tech: ["AWS PartyRock", "AWS", "IAM", "CIS Benchmarks"],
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
      { label: "Built on", value: "PartyRock" },
      { label: "Cloud", value: "AWS" },
      { label: "Mapped to", value: "CIS · SOC 2" },
    ],
    color: "#ffffff",
  },
  {
    id: 4,
    slug: "securcoachai",
    title: "SecurCoachAI",
    tagline: "A security coach grounded in real sources, red-teamed against prompt injection.",
    description: "A cybersecurity coach with RAG-grounded chat (Llama 3.3 70B), quizzes and hands-on labs. Its agent can call only one read-only search tool, behind prompt-injection screening and server-side JWT checks.",
    tech: ["Python", "Streamlit", "React", "Supabase"],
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
      { label: "Model", value: "Llama 3.3 70B" },
      { label: "Grounding", value: "RAG" },
      { label: "Tools", value: "Read-only" },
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
