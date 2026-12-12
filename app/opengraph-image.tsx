import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE } from "@/lib/site";

export const alt = SITE.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share card in the site's language: the dithered signal dome above, the
// dithered horizon below, the name in bold and one line in the accent serif.
// Rendered once at build time.
export default async function OpenGraphImage() {
  const root = process.cwd();
  const [signal, horizon, serif, sans, sansBold] = await Promise.all([
    readFile(join(root, "public/textures/signal.png")),
    readFile(join(root, "public/textures/horizon.png")),
    readFile(join(root, "app/fonts/InstrumentSerif-Italic.woff")),
    readFile(join(root, "app/fonts/og/Geist-Regular.woff")),
    readFile(join(root, "app/fonts/og/Geist-Bold.woff")),
  ]);
  const src = (b: Buffer) => `data:image/png;base64,${b.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#000",
          color: "#fff",
          fontFamily: "Geist",
          padding: "0 80px",
          position: "relative",
        }}
      >
        <img src={src(signal)} width={1280} height={800} alt="" style={{ position: "absolute", top: -170, left: -40, opacity: 0.36 }} />
        <img src={src(horizon)} width={1920} height={330} alt="" style={{ position: "absolute", bottom: -40, left: -360, opacity: 0.3 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 3, color: "#a1a1aa", textTransform: "uppercase" }}>
          <div style={{ width: 10, height: 10, borderRadius: 10, background: "#34d399" }} />
          Open to work · Cebu, PH
        </div>
        <div style={{ display: "flex", fontSize: 80, fontWeight: 700, marginTop: 22, letterSpacing: -3, lineHeight: 1 }}>{SITE.name}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 18 }}>
          <span style={{ fontSize: 40, color: "#d4d4d8" }}>{SITE.jobTitle}.</span>
          <span style={{ fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: 50, color: "#fff" }}>Built to ship.</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: sans, style: "normal", weight: 400 },
        { name: "Geist", data: sansBold, style: "normal", weight: 700 },
        { name: "Instrument Serif", data: serif, style: "italic", weight: 400 },
      ],
    }
  );
}
