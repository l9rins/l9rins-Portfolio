import type { WhoAmI } from "@/app/api/whoami/route";

/** Loopback, private and link-local addresses are never shown as "public". */
export function isPublicIp(ip: string) {
  const v4 = ip.match(/^(\d+)\.(\d+)\./);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return !(a === 10 || a === 127 || a === 0 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127));
  }
  const v6 = ip.toLowerCase();
  return !(v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80") || v6.startsWith("::ffff:127.") || v6 === "::");
}

/** One line of the "what your browser shared" readout. */
export type Line = { tag: string; text: string };

const regionNames = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;

function browserName(ua: string) {
  const pick = (re: RegExp, name: string) => {
    const m = ua.match(re);
    return m ? `${name} ${m[1]}` : null;
  };
  return (
    pick(/Edg\/(\d+)/, "Edge") ||
    pick(/OPR\/(\d+)/, "Opera") ||
    pick(/Firefox\/(\d+)/, "Firefox") ||
    pick(/Chrome\/(\d+)/, "Chrome") ||
    (/Safari\//.test(ua) ? pick(/Version\/(\d+)/, "Safari") : null) ||
    "your browser"
  );
}

function osName(ua: string) {
  if (/Windows/.test(ua)) return "Windows";
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/Mac OS X/.test(ua)) return "macOS";
  if (/Android/.test(ua)) return "Android";
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/Linux/.test(ua)) return "Linux";
  return "an unknown OS";
}

/**
 * Builds the readout from what the server saw (Vercel headers, may be null)
 * and what the browser exposes to every page. Pure apart from reading
 * navigator/screen, so it works without the API.
 */
export function buildReadout(who: WhoAmI | null): Line[] {
  const lines: Line[] = [];
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string } };

  if (who) {
    const country = who.country ? regionNames?.of(who.country) ?? who.country : null;
    const place = [who.city, who.region && who.region !== who.city ? who.region : null, country].filter(Boolean).join(", ");
    if (place) lines.push({ tag: "geo", text: `${place}${who.postalCode ? ` ${who.postalCode}` : ""}` });
    if (who.latitude && who.longitude) {
      lines.push({ tag: "gps", text: `about ${Number(who.latitude).toFixed(2)}, ${Number(who.longitude).toFixed(2)}` });
    }
    if (who.ip && isPublicIp(who.ip)) lines.push({ tag: "net", text: `public IP ${who.ip}` });
  }

  const memory = nav.deviceMemory ? ` · ${nav.deviceMemory} GB RAM` : "";
  const cores = nav.hardwareConcurrency ? ` · ${nav.hardwareConcurrency} cores` : "";
  lines.push({ tag: "device", text: `${osName(nav.userAgent)}${cores}${memory} · ${screen.width}×${screen.height} screen` });
  lines.push({ tag: "browser", text: `${browserName(nav.userAgent)} · ${nav.language}` });

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  lines.push({ tag: "tz", text: `${tz} · ${time} for you` });

  if (nav.connection?.effectiveType) lines.push({ tag: "link", text: `${nav.connection.effectiveType.toUpperCase()} connection` });
  if (document.referrer) {
    try {
      lines.push({ tag: "from", text: `you came from ${new URL(document.referrer).hostname}` });
    } catch {
      /* ignore malformed referrers */
    }
  }
  return lines;
}
