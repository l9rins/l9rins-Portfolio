/**
 * GET /api/whoami: echoes back what Vercel's edge network already knows
 * about the request, from Vercel's own request headers. No third-party
 * lookups, nothing logged, nothing stored, never cached.
 * Vercel doesn't expose the visitor's ISP, so there's no ISP field.
 * Locally (no Vercel headers) every field is null.
 */
export const runtime = "edge";
export const dynamic = "force-dynamic";

export type WhoAmI = {
  ip: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  postalCode: string | null;
  latitude: string | null;
  longitude: string | null;
  timezone: string | null;
};

function decode(value: string | null) {
  if (!value) return null;
  try {
    return decodeURIComponent(value); // city is RFC 3986 encoded
  } catch {
    return value;
  }
}

export function readWhoAmI(headers: Headers): WhoAmI {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  return {
    ip: headers.get("x-real-ip") || forwarded,
    city: decode(headers.get("x-vercel-ip-city")),
    region: headers.get("x-vercel-ip-country-region"),
    country: headers.get("x-vercel-ip-country"),
    postalCode: headers.get("x-vercel-ip-postal-code"),
    latitude: headers.get("x-vercel-ip-latitude"),
    longitude: headers.get("x-vercel-ip-longitude"),
    timezone: headers.get("x-vercel-ip-timezone"),
  };
}

export function GET(request: Request) {
  return Response.json(readWhoAmI(request.headers), {
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "X-Robots-Tag": "noindex",
    },
  });
}
