import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE } from "@/lib/site";

export const alt = SITE.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share card: the same dithered "signal dome" as the site background, with
// name, role and location. Rendered once at build time.
export default async function OpenGraphImage() {
  const signal = await readFile(join(process.cwd(), "public/textures/signal.png"));
  const signalSrc = `data:image/png;base64,${signal.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          background: "#000",
          color: "#fff",
          padding: "72px 80px",
          position: "relative",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={signalSrc}
          width={1280}
          height={800}
          alt=""
          style={{ position: "absolute", top: -60, left: -40, opacity: 0.32 }}
        />
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#a1a1aa", textTransform: "uppercase" }}>
          Cebu, PH · Open to work
        </div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, marginTop: 20, letterSpacing: -2 }}>
          {SITE.name}
        </div>
        <div style={{ display: "flex", fontSize: 38, color: "#d4d4d8", marginTop: 10 }}>
          {SITE.jobTitle}
        </div>
      </div>
    ),
    size
  );
}
