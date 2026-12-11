/**
 * @jest-environment node
 */
import { findAnswer } from "@/lib/ask/answers";
import { readWhoAmI, GET } from "@/app/api/whoami/route";
import { isPublicIp } from "@/lib/ask/readout";

describe("findAnswer", () => {
  it.each([
    ["Are you open to work?", "hire"],
    ["what's your stack", "stack"],
    ["What is KapwaFi?", "kapwafi"],
    ["where are you based?", "location"],
    ["Can I see your resume", "resume"],
    ["how do I contact you", "contact"],
    ["Tell me about yourself", "about"],
    ["do you know react?", "stack"],
    ["what certifications do you have", "security"],
  ])("answers %p", (q, id) => {
    expect(findAnswer(q)?.id).toBe(id);
  });

  it.each([
    "What's the weather in Tokyo?",
    "where is the nearest pizza place",
    "what is react",
    "how old is the universe",
    "",
    "?",
  ])("leaves %p to the joke", (q) => {
    expect(findAnswer(q)).toBeNull();
  });
});

describe("/api/whoami", () => {
  const headers = new Headers({
    "x-real-ip": "203.0.113.7",
    "x-forwarded-for": "203.0.113.7, 10.0.0.1",
    "x-vercel-ip-city": "S%C3%A3o%20Paulo",
    "x-vercel-ip-country": "BR",
    "x-vercel-ip-country-region": "SP",
    "x-vercel-ip-postal-code": "01000",
    "x-vercel-ip-latitude": "-23.55",
    "x-vercel-ip-longitude": "-46.63",
    "x-vercel-ip-timezone": "America/Sao_Paulo",
  });

  it("reads Vercel's geo headers and decodes the city", () => {
    expect(readWhoAmI(headers)).toEqual({
      ip: "203.0.113.7",
      city: "São Paulo",
      region: "SP",
      country: "BR",
      postalCode: "01000",
      latitude: "-23.55",
      longitude: "-46.63",
      timezone: "America/Sao_Paulo",
    });
  });

  it("falls back to the first x-forwarded-for address", () => {
    expect(readWhoAmI(new Headers({ "x-forwarded-for": "198.51.100.2, 10.0.0.1" })).ip).toBe("198.51.100.2");
  });

  it("returns nulls without Vercel headers and is never cached", async () => {
    const res = GET(new Request("http://localhost/api/whoami"));
    expect(res.headers.get("cache-control")).toContain("no-store");
    const body = await res.json();
    expect(Object.values(body).every((v) => v === null)).toBe(true);
  });
});

describe("isPublicIp", () => {
  it.each(["203.0.113.7", "8.8.8.8", "2001:4860:4860::8888"])("%p is public", (ip) => expect(isPublicIp(ip)).toBe(true));
  it.each(["127.0.0.1", "10.1.2.3", "192.168.1.5", "172.20.0.1", "100.64.0.1", "::1", "fd00::1", "fe80::1"])("%p is not", (ip) =>
    expect(isPublicIp(ip)).toBe(false)
  );
});
