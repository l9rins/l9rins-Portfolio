/**
 * Visit counter for the footer ("You're one of 14,203 visitors").
 *
 * Backed by a Redis REST endpoint: Upstash (UPSTASH_REDIS_REST_URL/TOKEN) or
 * Vercel's Upstash integration (KV_REST_API_URL/TOKEN). Stores one number and
 * nothing about the visitor: no IP, no cookie, no user agent. The browser
 * counts itself once per session (sessionStorage). Without those variables
 * the endpoint answers { count: null } and the footer simply hides the pill.
 */
export const runtime = "edge";
export const dynamic = "force-dynamic";

const KEY = "visits:total";

function redis() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function call(cmd: "get" | "incr") {
  const r = redis();
  if (!r) return null;
  try {
    const res = await fetch(`${r.url}/${cmd}/${KEY}`, {
      method: cmd === "incr" ? "POST" : "GET",
      headers: { Authorization: `Bearer ${r.token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const { result } = (await res.json()) as { result: string | number | null };
    const n = Number(result);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

const headers = { "Cache-Control": "private, no-store, max-age=0", "X-Robots-Tag": "noindex" };

export async function GET() {
  return Response.json({ count: await call("get") }, { headers });
}

export async function POST() {
  return Response.json({ count: await call("incr") }, { headers });
}
