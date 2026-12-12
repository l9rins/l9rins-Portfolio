import type { WhoAmI } from "@/app/api/whoami/route";
import { sessionSnapshot } from "@/lib/ask/session";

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

/**
 * One line of the "what your browser shared" readout, plus a quip about that
 * exact value: the menace is specific, so it lands, and it is always a joke.
 */
export type Line = { tag: string; text: string; aside?: string };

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

/** The graphics card, as WebGL reports it to any page ("NVIDIA GeForce RTX 3060"). */
function gpuName(): string | null {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl") as WebGLRenderingContext | null;
    if (!gl) return null;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return cleanGpu(raw);
  } catch {
    return null;
  }
}

/** "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x2503) Direct3D11 vs_5_0 ps_5_0, D3D11)" -> "NVIDIA GeForce RTX 3060" */
export function cleanGpu(raw: string): string | null {
  let name = raw;
  const angle = raw.match(/^ANGLE \((.*)\)$/);
  if (angle) {
    const parts = angle[1].split(", ");
    name = parts[1] ?? parts[0];
  }
  if (/swiftshader|llvmpipe|software/i.test(name)) return "software renderer (no GPU at all)";
  name = name
    .replace(/ANGLE Metal Renderer:\s*/i, "")
    .replace(/\((R|TM)\)/gi, "")
    .replace(/\s*\(0x[0-9a-f]+\)/gi, "")
    .replace(/\s*(Direct3D|OpenGL|Vulkan|Metal).*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  return name && !/^(webkit webgl|mozilla|generic renderer)$/i.test(name) ? name : null;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
function duration(sec: number) {
  const m = Math.floor(sec / 60);
  return m ? `${m}m ${String(sec % 60).padStart(2, "0")}s` : `${sec}s`;
}

/**
 * Builds the readout from what the server saw (Vercel headers, may be null)
 * and what the browser exposes to every page. Pure apart from reading
 * navigator/screen, so it works without the API.
 */
export async function buildReadout(who: WhoAmI | null): Promise<Line[]> {
  const lines: Line[] = [];
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string };
    globalPrivacyControl?: boolean;
    getBattery?: () => Promise<{ level: number; charging: boolean }>;
  };

  if (who) {
    const country = who.country ? regionNames?.of(who.country) ?? who.country : null;
    const place = [who.city, who.region && who.region !== who.city ? who.region : null, country].filter(Boolean).join(", ");
    if (place) {
      const town = who.city || country || "there";
      lines.push({ tag: "geo", text: `${place}${who.postalCode ? ` ${who.postalCode}` : ""}`, aside: `${town}, huh. Lovely this time of year. I'd send a postcard, but I only have your postcode.` });
    }
    if (who.latitude && who.longitude) {
      lines.push({ tag: "gps", text: `about ${Number(who.latitude).toFixed(2)}, ${Number(who.longitude).toFixed(2)}`, aside: "Close enough to wave. Don't look out the window." });
    }
    if (who.ip && isPublicIp(who.ip)) lines.push({ tag: "net", text: `public IP ${who.ip}`, aside: "I've written it on a sticky note. It's on my fridge now." });
  }

  const memory = nav.deviceMemory ? ` · ${nav.deviceMemory} GB RAM` : "";
  const cores = nav.hardwareConcurrency ? ` · ${nav.hardwareConcurrency} cores` : "";
  const os = osName(nav.userAgent);
  const phone = Math.min(screen.width, screen.height) < 500;
  lines.push({
    tag: "device",
    text: `${os}${cores}${memory} · ${screen.width}×${screen.height} screen`,
    aside: phone
      ? "Typed that on a phone, too. With your thumbs. Committed."
      : nav.hardwareConcurrency && nav.hardwareConcurrency >= 8
        ? `${nav.hardwareConcurrency} cores of raw power, and this is what you chose to do with them.`
        : `${os}. I'm not judging. I'm taking notes.`,
  });

  const gpu = gpuName();
  if (gpu) {
    const integrated = /intel|uhd|iris|apple|adreno|mali|radeon graphics|vega \d+ graphics|software/i.test(gpu);
    lines.push({
      tag: "gpu",
      text: gpu,
      aside: gpu.startsWith("software")
        ? "No graphics card at all. Are you a robot? Blink twice."
        : integrated
          ? "Integrated graphics. That's fine. We're both doing our best."
          : "Serious graphics card. Shame about the questions.",
    });
  }

  try {
    const bat = await nav.getBattery?.();
    if (bat && !(bat.charging && bat.level === 1)) {
      const pct = Math.round(bat.level * 100);
      lines.push({
        tag: "battery",
        text: `${pct}% · ${bat.charging ? "charging" : "on battery"}`,
        aside: bat.charging
          ? "Plugged in. Settling in for the long haul, I see."
          : pct <= 30
            ? `${pct}% left, and you're spending it on me. Plug in.`
            : "Unplugged. Brave. Let's see how long this lasts.",
      });
    }
  } catch {
    /* battery API not offered (Firefox, Safari) */
  }

  const browser = browserName(nav.userAgent);
  const b = browser.split(" ")[0];
  lines.push({
    tag: "browser",
    text: `${browser} · ${nav.language}`,
    aside:
      b === "Chrome" ? "Chrome. So Google already knew all this. I'm second in line."
      : b === "Safari" ? "Safari. Respectable. Didn't help, but respectable."
      : b === "Firefox" ? "Firefox. You're going to like how this ends."
      : b === "Edge" ? "Edge. Bold choice. Brave, even. (Not the browser.)"
      : "An unusual browser. Hiding something?",
  });

  if (nav.globalPrivacyControl || nav.doNotTrack === "1") {
    lines.push({ tag: "privacy", text: `${nav.globalPrivacyControl ? "Global Privacy Control" : "Do Not Track"}: on`, aside: "You asked every site not to track you. Adorable. I read it from the same list." });
  }

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const h = now.getHours();
  lines.push({
    tag: "tz",
    text: `${tz} · ${time} for you`,
    aside:
      h < 5 ? `It's ${time}. Whatever this is could have waited until morning.`
      : h < 12 ? "Morning recon. My favourite kind."
      : h < 18 ? (now.getDay() % 6 === 0 ? "A free weekend afternoon, and you chose to spend it here." : "Middle of the workday. Your boss would love this.")
      : "Evening. The perfect time to overshare with strangers' websites.",
  });

  if (nav.connection?.effectiveType) {
    lines.push({ tag: "link", text: `${nav.connection.effectiveType.toUpperCase()} connection`, aside: "Fast connection. This list loaded quickly for you. You're welcome." });
  }
  if (document.referrer) {
    try {
      lines.push({ tag: "from", text: `you came from ${new URL(document.referrer).hostname}`, aside: "So that's where you were before this. Noted." });
    } catch {
      /* ignore malformed referrers */
    }
  }

  // What you did on this page. Any site can watch this; this one only kept it in memory.
  const visit = sessionSnapshot();
  if (visit && visit.seconds > 2) {
    const bits = [`${duration(visit.seconds)} here`];
    if (visit.scrolled > 200) bits.push(`${visit.scrolled.toLocaleString("en-US")}px scrolled`);
    if (visit.clicks) bits.push(plural(visit.clicks, "click"));
    if (visit.visitNumber) bits.push(`visitor #${visit.visitNumber.toLocaleString("en-US")}`);
    lines.push({
      tag: "here",
      text: bits.join(" · "),
      aside: visit.reels.length
        ? `You hovered the ${list(visit.reels)} ${visit.reels.length > 1 ? "reels" : "reel"}. Good taste. Noted.`
        : visit.copied
          ? "You copied my email. Good. Use it."
          : visit.away
            ? `You left this tab ${visit.away === 1 ? "once" : `${visit.away} times`}. Where did you go?`
            : visit.sections.length
              ? `Made it to ${list(visit.sections.slice(-3))}. I was watching the whole way.`
              : "I watched all of it.",
    });
  }

  return lines;
}
