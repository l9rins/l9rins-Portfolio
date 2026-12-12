import { SITE } from "@/lib/site";

/**
 * What Ask Mark can answer for real. Every answer is written from content
 * that's already on the site (hero, services, projects, experience, FAQ).
 * Anything that doesn't match gets the "search it yourself" bit instead.
 */
export type Answer = {
  id: string;
  text: string;
  links?: { label: string; href: string }[];
};

type Entry = Answer & {
  /**
   * Words or phrases that signal this topic. A leading "~" marks a weak,
   * generic word (1 point); other words score 2 and phrases 3. A question
   * addressed to "you"/"your"/"Mark" gets +1. An answer needs 2 points, so
   * "where is the nearest pizza?" stays unanswered but "where are you
   * based?" doesn't.
   */
  keys: string[];
};

const gh = (repo: string) => `${SITE.github}/${repo}`;

const ENTRIES: Entry[] = [
  {
    id: "hire",
    keys: ["hire", "hiring", "~available", "availability", "open to work", "freelance", "contract", "~job", "~role", "work with you", "~looking for"],
    text: "Yes, I'm open to senior cloud security, full-stack and AI/ML engineering roles, plus high-impact contract projects. The quickest way to reach me is email.",
    links: [
      { label: "Email me", href: `mailto:${SITE.email}` },
      { label: "Resume (PDF)", href: SITE.resume },
    ],
  },
  {
    id: "contact",
    keys: ["contact", "email", "~reach", "get in touch", "talk to you", "message you", "~dm"],
    text: `Email is best: ${SITE.email}. I'm also on LinkedIn and X.`,
    links: [
      { label: "Email", href: `mailto:${SITE.email}` },
      { label: "LinkedIn", href: SITE.linkedin },
      { label: "X", href: SITE.x },
    ],
  },
  {
    id: "resume",
    keys: ["resume", "cv", "curriculum"],
    text: "Here's my resume as a PDF.",
    links: [{ label: "Open resume", href: SITE.resume }],
  },
  {
    id: "stack",
    keys: ["stack", "~tech", "~technologies", "languages", "frameworks", "~tools", "~react", "~next", "~typescript", "~python", "~java", "~spring"],
    text: "Mostly TypeScript, React and Next.js on the front end; Node.js, Python and Java (Spring Boot) on the back end; PostgreSQL, MongoDB and Redis for data; AWS, Docker and Vercel for running it.",
  },
  {
    id: "security",
    keys: ["security", "cloud security", "appsec", "certification", "certifications", "certified", "isc2", "jumpcloud", "google", "~aws"],
    text: "Application and cloud security is my track: I've secured the AWS-hosted sites of four Australian organizations. I hold the Google Cybersecurity Professional Certificate and JumpCloud Certified Advanced, completed AWS Academy Cloud Practitioner, and I'm selected for the ISC2 AI Security Certification pilot exam (Jan 2027). AWS Cloud Sec Advisor and SecurCoachAI are the projects to look at.",
    links: [
      { label: "AWS Cloud Sec Advisor", href: gh("aws-cloud-security-policy-advisor") },
      { label: "SecurCoachAI", href: gh("SecurCoachAI") },
    ],
  },
  {
    id: "projects",
    keys: ["projects", "portfolio", "~built", "~build", "~made", "~shipped", "~work on"],
    text: "The highlights: KapwaFi (group microlending on Stellar, a Demo Day finalist at the APAC Stellar Hackathon), SutoyDB (a Redis-compatible store in Java), AWS Cloud Sec Advisor (prioritized AWS security plans, built on PartyRock) and SecurCoachAI (a RAG-grounded security coach).",
    links: [{ label: "All repositories", href: `${SITE.github}?tab=repositories` }],
  },
  {
    id: "kapwafi",
    keys: ["kapwafi", "~stellar", "blockchain", "defi", "~lending", "hackathon", "apac", "fintech", "~crypto"],
    text: "KapwaFi is group microlending on Stellar, written in Rust (Soroban) and TypeScript: groups pool funds and build reputation, and peer vouching replaces collateral. It was a Demo Day finalist at the APAC Stellar Hackathon.",
    links: [{ label: "KapwaFi on GitHub", href: gh("kapwafi") }],
  },
  {
    id: "sutoydb",
    keys: ["sutoydb", "~redis", "~database", "key-value", "virtual threads"],
    text: "SutoyDB is a Redis-compatible in-memory key-value store I built from scratch with Java Virtual Threads, to learn how a concurrent data server really works.",
    links: [{ label: "SutoyDB on GitHub", href: gh("SutoyDB") }],
  },
  {
    id: "aws-advisor",
    keys: ["advisor", "~policy", "~policies", "~compliance"],
    text: "AWS Cloud Sec Advisor turns a description of your AWS setup into a prioritized security plan, with least-privilege IAM policies and checklists mapped to CIS and SOC 2. It's built on AWS PartyRock.",
    links: [{ label: "On GitHub", href: gh("aws-cloud-security-policy-advisor") }],
  },
  {
    id: "securcoach",
    keys: ["securcoach", "~coach", "~training", "threat detection"],
    text: "SecurCoachAI is a cybersecurity coach: RAG-grounded chat on Llama 3.3 70B, quizzes and labs. Its agent can call only one read-only search tool, and I red-teamed its prompt-injection filter.",
    links: [{ label: "On GitHub", href: gh("SecurCoachAI") }],
  },
  {
    id: "ai",
    keys: ["~ai", "~ml", "machine learning", "llm", "~llama", "~gemini", "~rag", "artificial intelligence"],
    text: "On the AI side I build LLM apps with guardrails: RAG, agents limited to read-only tools, and prompt-injection screening, using Llama 3.3 70B, Gemini and Python.",
  },
  {
    id: "experience",
    keys: ["experience", "~background", "career", "~history", "~previous", "~worked", "~companies", "~years"],
    text: "Right now, two freelance engagements: an offline, privacy-first records system for a dental clinic (in pilot with real patients), and four organizations for one Brisbane client, including the Graham and Doddsville investing-education platform (MVP shipped two weeks early, 98/100 Lighthouse). Before that, Head of Creative Services at Wildcats Esports League, and five years managing social media for US brands.",
  },
  {
    id: "location",
    keys: ["~where", "location", "based", "~live", "~cebu", "~philippines", "timezone", "time zone", "~remote"],
    text: "I'm in Cebu, Philippines (UTC+8), building for teams anywhere.",
  },
  {
    id: "about",
    keys: ["who are you", "who is mark", "about you", "yourself", "introduce", "~mark"],
    text: `I'm ${SITE.name}, a cloud security and full-stack engineer in Cebu. I build things that ship, from blockchain microfinance on Stellar to AI-powered security tools on AWS.`,
  },
  {
    id: "github",
    keys: ["github", "~repos", "repositories", "open source", "~code"],
    text: "Everything public is on GitHub under @l9rins. The activity calendar on this page is live from there.",
    links: [{ label: "github.com/l9rins", href: SITE.github }],
  },
  {
    id: "site",
    keys: ["this site", "this website", "how did you build", "how is this built", "made this", "portfolio built", "this page"],
    text: "This site is Next.js on Vercel. This Ask box runs no AI at all: real answers come from a small list I wrote, and everything else gets the treatment you may have just seen.",
  },
];

function normalize(s: string) {
  return ` ${s.toLowerCase().replace(/[^a-z0-9+#\s-]/g, " ").replace(/\s+/g, " ").trim()} `;
}

/** Best matching answer, or null when the question isn't about Mark. */
export function findAnswer(question: string): Answer | null {
  const q = normalize(question);
  if (q.trim().length < 2) return null;
  const addressed = / (you|your|yours|yourself|mark|mark s) /.test(q) ? 1 : 0;
  let best: { entry: Entry; score: number } | null = null;
  for (const entry of ENTRIES) {
    let score = 0;
    for (const raw of entry.keys) {
      const weak = raw.startsWith("~");
      const key = weak ? raw.slice(1) : raw;
      if (q.includes(` ${key} `)) score += weak ? 1 : key.includes(" ") ? 3 : 2;
    }
    if (score > 0) score += addressed;
    if (score > 0 && (!best || score > best.score)) best = { entry, score };
  }
  if (!best || best.score < 2) return null;
  const { id, text, links } = best.entry;
  return { id, text, links };
}

export const SUGGESTIONS = ["Are you open to work?", "What's your stack?", "What is KapwaFi?", "What's the weather in Tokyo?"];
