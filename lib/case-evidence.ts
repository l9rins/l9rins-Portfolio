/**
 * What each case study shows beyond the overview: how the system is wired,
 * what can go wrong with it, and (for the AWS advisor) the policies before
 * and after. Every line here comes from the project's own repository: its
 * README, its source, or the sample output it ships. Nothing is invented,
 * and open problems are listed as open.
 */

export type NodeKind = "actor" | "core" | "store" | "external" | "planned" | "optional";

export type ArchNode = {
  id: string;
  label: string;
  /** One short line under the label: what it does, or what it runs on. */
  sub?: string;
  kind?: NodeKind;
  /** Pin to a row (cross-axis slot). Unpinned columns are centred. */
  row?: number;
};

export type ArchEdge = {
  from: string;
  to: string;
  label?: string;
  /** Optional or not built yet: drawn dashed. */
  dashed?: boolean;
};

export type ArchGroup = { label: string; nodes: string[] };

export type Architecture = {
  /** Left to right on wide screens, top to bottom on phones. */
  columns: ArchNode[][];
  edges: ArchEdge[];
  groups?: ArchGroup[];
  caption: string;
  source: string;
};

export type ThreatStatus = "handled" | "partial" | "open" | "accepted";

export type Threat = {
  threat: string;
  /** What in the code stops it, or why it doesn't yet. */
  control: string;
  where: string;
  status: ThreatStatus;
};

export type PolicyDiff = {
  title: string;
  why: string;
  before: { label: string; json: string };
  after: { label: string; json: string };
  /** How to check it held, from the checklist's PASS/FAIL line. */
  verify: string;
  control: string;
};

export type CaseEvidence = {
  architecture: Architecture;
  threats: { scope: string; items: Threat[] };
  policies?: { intro: string; items: PolicyDiff[] };
};

const j = (o: unknown) => JSON.stringify(o, null, 2);

export const evidence: Record<string, CaseEvidence> = {
  kapwafi: {
    architecture: {
      columns: [
        [{ id: "wallet", label: "Freighter wallet", sub: "Signs every call", kind: "actor" }],
        [{ id: "web", label: "React frontend", sub: "Vite · polls contract events", kind: "core" }],
        [
          { id: "groups", label: "Group registry", sub: "4–8 members, pooled mUSDC", kind: "core", row: 0 },
          { id: "loans", label: "Loan manager", sub: "Request · vouch · repay", kind: "core", row: 1 },
        ],
        [
          { id: "rep", label: "Reputation engine", sub: "Starts at 100", kind: "store", row: 0 },
          { id: "token", label: "mUSDC token", sub: "Stellar Asset Contract", kind: "store", row: 2 },
        ],
        [{ id: "blend", label: "Blend Capital pool", sub: "Idle-fund yield", kind: "planned", row: 2 }],
      ],
      edges: [
        { from: "wallet", to: "web", label: "sign" },
        { from: "web", to: "groups", label: "create · contribute" },
        { from: "web", to: "loans", label: "request · vouch · repay" },
        { from: "groups", to: "rep", label: "+10" },
        { from: "loans", to: "rep", label: "+20 / −20" },
        { from: "groups", to: "token", label: "transfer_from" },
        { from: "loans", to: "token", label: "disburse at majority" },
        { from: "token", to: "blend", label: "planned", dashed: true },
      ],
      groups: [{ label: "One Soroban contract · Rust · immutable", nodes: ["groups", "loans", "rep"] }],
      caption:
        "A single immutable Soroban contract holds the groups, the loans and every member's reputation. The browser never holds funds: Freighter signs, the contract moves mUSDC. Blend is on the roadmap, supply-side only.",
      source: "README architecture and contract source (sukichain/contracts/kapwafi/src/lib.rs)",
    },
    threats: {
      scope: "The lending contract on Stellar testnet, read against its source.",
      items: [
        {
          threat: "Someone acts for another member",
          control: "Every state-changing function calls require_auth() on the caller before it reads anything.",
          where: "create_group · contribute · request_loan · vouch_for_loan · repay_loan",
          status: "handled",
        },
        {
          threat: "A borrower vouches for themselves, or vouches twice",
          control: "Vouching rejects the borrower, anyone already in the voucher list and anyone outside the group.",
          where: "vouch_for_loan",
          status: "handled",
        },
        {
          threat: "Borrowing more than you put in",
          control: "Loans are capped at 3× your own contributions, one active loan per member, and you need a reputation of at least 100.",
          where: "request_loan",
          status: "handled",
        },
        {
          threat: "The token address is swapped after launch",
          control: "initialize() runs once, needs the admin's signature, and the contract has no upgrade path.",
          where: "initialize",
          status: "handled",
        },
        {
          threat: "Overpaying or underpaying a repayment",
          control: "The contract works out principal plus the fixed 4% itself and pulls exactly that; only the borrower can repay.",
          where: "repay_loan",
          status: "handled",
        },
        {
          threat: "A majority vouches for a friend who never repays",
          control: "The cap limits the damage and a default costs 20 reputation, but peer trust is the model, so the social risk stays.",
          where: "check_default",
          status: "accepted",
        },
        {
          threat: "One group's loan is paid out of another group's deposits",
          control: "Disbursal checks the borrower's cap but not the group's own pool, and all groups share one contract balance. Next fix: require principal ≤ pool_balance before the transfer.",
          where: "vouch_for_loan",
          status: "open",
        },
        {
          threat: "Bugs that tests don't catch",
          control: "Eight unit tests cover the main path. A production audit is on the roadmap, not done.",
          where: "test.rs",
          status: "open",
        },
      ],
    },
  },

  sutoydb: {
    architecture: {
      columns: [
        [{ id: "client", label: "Client", sub: "redis-cli or any RESP2 client", kind: "actor" }],
        [{ id: "conn", label: "Connection handler", sub: "One virtual thread each", kind: "core" }],
        [{ id: "resp", label: "RESP2 parser", sub: "Arrays, bulk, inline", kind: "core" }],
        [{ id: "cmd", label: "Command handler", sub: "PING SET GET DEL INFO", kind: "core" }],
        [
          { id: "store", label: "Storage", sub: "ConcurrentHashMap + TTL", kind: "store", row: 0 },
          { id: "aofw", label: "AOF writer", sub: "Logs SET and DEL", kind: "core", row: 1 },
        ],
        [
          { id: "expiry", label: "Active expiry", sub: "Sweeps once a second", kind: "core", row: 0 },
          { id: "aof", label: "sutoy.aof", sub: "Replayed on boot", kind: "store", row: 2 },
        ],
      ],
      edges: [
        { from: "client", to: "conn", label: "TCP :6379" },
        { from: "conn", to: "resp" },
        { from: "resp", to: "cmd" },
        { from: "cmd", to: "store", label: "read / write" },
        { from: "cmd", to: "aofw", label: "writes only" },
        { from: "aofw", to: "aof", label: "flush / 1,000" },
        { from: "expiry", to: "store", label: "evict" },
        { from: "aof", to: "store", label: "replay", dashed: true },
      ],
      groups: [{ label: "One JVM process · Java 21 · no dependencies", nodes: ["conn", "resp", "cmd", "store", "aofw", "expiry"] }],
      caption:
        "Each connection gets its own virtual thread, so blocking reads are cheap. Writes hit the map and the append-only log; on startup the log is replayed into memory. Expired keys go two ways: checked on read, and swept by a background sampler.",
      source: "README architecture and src/main/java",
    },
    threats: {
      scope: "What happens if the server is reachable from a network, read against its source.",
      items: [
        {
          threat: "Malformed or hostile protocol input",
          control: "The parser rejects bad lengths and unknown types; that one connection is logged and closed while the server and every other client carry on.",
          where: "RespParser",
          status: "handled",
        },
        {
          threat: "Expiry deletes a value that was just rewritten",
          control: "The sweeper removes a key only if it still maps to the exact expired value: remove(key, value), not remove(key).",
          where: "Storage.activeExpiration",
          status: "handled",
        },
        {
          threat: "Expiry work starves requests",
          control: "The sweeper runs once a second, at most 10 rounds of 20 sampled keys, and stops early when fewer than a quarter were expired.",
          where: "Storage",
          status: "handled",
        },
        {
          threat: "Thousands of slow or idle connections",
          control: "Virtual threads keep each one cheap, but there is no idle timeout or connection limit yet.",
          where: "SutoyDB · ConnectionHandler",
          status: "partial",
        },
        {
          threat: "Losing recent writes in a crash",
          control: "The log is flushed every 1,000 writes and on clean shutdown. Up to that many writes can be lost: a deliberate speed trade-off.",
          where: "AofWriter",
          status: "accepted",
        },
        {
          threat: "Anyone who can reach the port can read and write",
          control: "There is no AUTH and the socket listens on every interface. Run it on localhost or a private network until a requirepass lands.",
          where: "SutoyDB (ServerSocket)",
          status: "open",
        },
        {
          threat: "One request asks for gigabytes of memory",
          control: "A bulk string's declared length is allocated up front with no ceiling. Next fix: cap it, as Redis does with proto-max-bulk-len.",
          where: "RespParser.parseBulkString",
          status: "open",
        },
      ],
    },
  },

  "aws-cloud-sec-advisor": {
    architecture: {
      columns: [
        [{ id: "you", label: "You", sub: "Describe the stack", kind: "actor" }],
        [{ id: "app", label: "PartyRock app", sub: "Input widgets", kind: "core" }],
        [{ id: "prompt", label: "System prompt", sub: "Principal security architect", kind: "core" }],
        [{ id: "model", label: "Foundation model", sub: "Hosted by PartyRock", kind: "external" }],
        [
          { id: "plan", label: "Prioritised checklist", sub: "Now · 1–4 wks · 1–3 mo", kind: "store" },
          { id: "fix", label: "Copy-paste fixes", sub: "IAM JSON · CLI", kind: "store" },
          { id: "map", label: "Control mapping", sub: "CIS v1.5 · SOC 2 CC6", kind: "store" },
        ],
      ],
      edges: [
        { from: "you", to: "app", label: "e.g. EC2 + S3 + RDS" },
        { from: "app", to: "prompt" },
        { from: "prompt", to: "model", label: "Well-Architected grounding" },
        { from: "model", to: "plan" },
        { from: "model", to: "fix" },
        { from: "model", to: "map" },
      ],
      groups: [{ label: "Rigid Markdown schema, enforced by the prompt", nodes: ["plan", "fix", "map"] }],
      caption:
        "No backend of its own: the work is in the prompt. It fixes the persona, grounds every answer in the Well-Architected Security Pillar and forces one structure, so each item comes with a PASS / FAIL check you can run yourself.",
      source: "README prompt design and sample-output/security-checklist-example.md",
    },
    threats: {
      scope: "The threats the sample checklist covers for a small startup on EC2, S3 and RDS.",
      items: [
        {
          threat: "Stolen root credentials",
          control: "No root access keys, hardware or virtual MFA on root, alarm on every root login.",
          where: "CIS 1.4 · 1.5",
          status: "handled",
        },
        {
          threat: "A compromised instance reads every bucket",
          control: "A dedicated EC2 role scoped to one bucket's ARNs; any \"Resource\": \"*\" is a FAIL.",
          where: "EC2 instance role",
          status: "handled",
        },
        {
          threat: "Database password leaks from code or .env",
          control: "Credentials move to Secrets Manager, read at runtime, the role can fetch that one secret, rotation every 30 days.",
          where: "Secrets Manager",
          status: "handled",
        },
        {
          threat: "A bucket is made public by mistake",
          control: "All four Block Public Access settings on, no \"Principal\": \"*\" without a condition, HTTPS-only bucket policy.",
          where: "S3",
          status: "handled",
        },
        {
          threat: "The database is reachable from the internet",
          control: "Private subnet, PubliclyAccessible false, security group open only to the app's security group.",
          where: "RDS · CIS 5.2",
          status: "handled",
        },
        {
          threat: "Nobody notices an intrusion",
          control: "Multi-region CloudTrail with log validation, GuardDuty, Security Hub, five CloudWatch alarms.",
          where: "CIS 3.1 · 3.6 · 3.9",
          status: "handled",
        },
        {
          threat: "The model writes a wrong or over-broad policy",
          control: "Every item ships with a command to verify it and placeholders you must replace, but a person still has to run the checks.",
          where: "The advisor itself",
          status: "partial",
        },
      ],
    },
    policies: {
      intro:
        "The pattern the checklist marks as a FAIL, and the policy it hands back. The \"after\" side is copied from the advisor's sample output; the \"before\" is the misconfiguration its FAIL line names.",
      items: [
        {
          title: "EC2 role → S3",
          why: "A wildcard lets a compromised instance read, overwrite or delete every bucket in the account.",
          before: {
            label: "FAIL · wildcard resource",
            json: j({
              Version: "2012-10-17",
              Statement: [{ Effect: "Allow", Action: "s3:*", Resource: "*" }],
            }),
          },
          after: {
            label: "PASS · one bucket, four actions",
            json: j({
              Version: "2012-10-17",
              Statement: [
                {
                  Effect: "Allow",
                  Action: ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"],
                  Resource: ["arn:aws:s3:::YOUR-SPECIFIC-BUCKET-NAME", "arn:aws:s3:::YOUR-SPECIFIC-BUCKET-NAME/*"],
                },
              ],
            }),
          },
          verify: "aws iam get-role-policy … → no \"Resource\": \"*\" on any s3 action",
          control: "Least privilege · Top misconfiguration #1",
        },
        {
          title: "EC2 role → Secrets Manager",
          why: "secretsmanager:* lets the app read, change or delete every secret, not just its own database password.",
          before: {
            label: "FAIL · every secret, every action",
            json: j({
              Version: "2012-10-17",
              Statement: [{ Effect: "Allow", Action: "secretsmanager:*", Resource: "*" }],
            }),
          },
          after: {
            label: "PASS · one secret, read only",
            json: j({
              Version: "2012-10-17",
              Statement: [
                {
                  Effect: "Allow",
                  Action: "secretsmanager:GetSecretValue",
                  Resource: "arn:aws:secretsmanager:REGION:ACCOUNT-ID:secret:prod/myapp/rds-credentials-*",
                },
              ],
            }),
          },
          verify: "Role can fetch prod/myapp/rds-credentials and nothing else",
          control: "SOC 2 CC6 · credentials out of code",
        },
        {
          title: "S3 bucket policy",
          why: "Without it, requests over plain HTTP are accepted and the data crosses the network unencrypted.",
          before: {
            label: "FAIL · no transport rule",
            json: j({ Version: "2012-10-17", Statement: [] }),
          },
          after: {
            label: "PASS · deny anything not over TLS",
            json: j({
              Version: "2012-10-17",
              Statement: [
                {
                  Sid: "DenyNonHTTPS",
                  Effect: "Deny",
                  Principal: "*",
                  Action: "s3:*",
                  Resource: ["arn:aws:s3:::YOUR-BUCKET-NAME", "arn:aws:s3:::YOUR-BUCKET-NAME/*"],
                  Condition: { Bool: { "aws:SecureTransport": "false" } },
                },
              ],
            }),
          },
          verify: "aws s3api get-bucket-policy --bucket YOUR-BUCKET-NAME",
          control: "SOC 2 · encryption in transit",
        },
      ],
    },
  },

  securcoachai: {
    architecture: {
      columns: [
        [{ id: "login", label: "React login", sub: "Validation, strength rules", kind: "actor" }],
        [{ id: "auth", label: "Supabase Auth", sub: "Issues the JWT", kind: "external" }],
        [{ id: "dash", label: "Streamlit dashboard", sub: "Verifies the JWT signature", kind: "core" }],
        [
          { id: "guard", label: "Prompt guard + agent", sub: "sanitize_input · one tool", kind: "core" },
          { id: "db", label: "Supabase Postgres", sub: "Chats, quiz scores", kind: "store" },
          { id: "trace", label: "Langfuse", sub: "Prompt tracing", kind: "optional" },
        ],
        [
          { id: "rag", label: "RAG store", sub: "sentence-transformers, top 3", kind: "store" },
          { id: "llm", label: "Llama 3.3 70B", sub: "Groq, streamed", kind: "external" },
        ],
      ],
      edges: [
        { from: "login", to: "auth", label: "email + password" },
        { from: "auth", to: "dash", label: "JWT" },
        { from: "dash", to: "guard" },
        { from: "dash", to: "db", label: "filtered by user_id" },
        { from: "dash", to: "trace", dashed: true },
        { from: "guard", to: "rag", label: "search_docs (read-only)" },
        { from: "guard", to: "llm", label: "grounded prompt" },
      ],
      caption:
        "Sign-in happens in React; the Streamlit app trusts nothing until it has checked the token's signature and audience itself. Answers are grounded in the three closest passages from your own documents, and the agent can call exactly one tool, which only reads.",
      source: "README architecture and streamlit/ (auth.py, llm_engine.py, db.py)",
    },
    threats: {
      scope: "The coach as deployed: the auth hand-off, user data and the model.",
      items: [
        {
          threat: "A forged or tampered session token",
          control: "PyJWT checks the signature (HS256 or ES256) and the audience \"authenticated\"; anything else is rejected, with no email-only fallback.",
          where: "auth.verify_jwt",
          status: "handled",
        },
        {
          threat: "Reading another user's chats",
          control: "Every query filters on the signed-in user_id. The app uses the service-role key, so this filter is the only wall: row-level security as a second layer is the next step.",
          where: "db.py",
          status: "partial",
        },
        {
          threat: "The agent is talked into doing damage",
          control: "It has one tool, search_docs, which only reads; unknown tool names are refused and it runs a single tool pass.",
          where: "llm_engine agent loop",
          status: "handled",
        },
        {
          threat: "Script injected through chat content",
          control: "User content is HTML-escaped before it is rendered.",
          where: "app.py",
          status: "handled",
        },
        {
          threat: "\"Ignore previous instructions\" in a message",
          control: "A pattern filter strips known hijack phrases and warns. Rewording gets past it, so the real limit is how little the agent can do.",
          where: "sanitize_input",
          status: "partial",
        },
        {
          threat: "Token left in the address bar",
          control: "The JWT arrives as ?token= and is removed from the URL right after it is verified, but it can still sit in browser history. Next: a POST or cookie hand-off.",
          where: "auth.require_auth",
          status: "partial",
        },
        {
          threat: "Instructions hidden inside an uploaded document",
          control: "Retrieved passages are added as system messages, which gives document text the model's highest trust. Next: pass them as quoted user data.",
          where: "llm_engine._build_messages",
          status: "open",
        },
      ],
    },
  },
};

export function getEvidence(slug: string): CaseEvidence | undefined {
  return evidence[slug];
}

export const STATUS_LABEL: Record<ThreatStatus, string> = {
  handled: "Handled",
  partial: "Partly",
  open: "Open",
  accepted: "Accepted",
};
