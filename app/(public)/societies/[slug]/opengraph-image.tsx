// FILE PATH: app/(public)/societies/[slug]/opengraph-image.tsx   (NEW)
// Har society ka apna WhatsApp / Facebook link preview card (1200x630), khud-ba-khud data se:
// society ka naam, city, NOC status aur starting price. Society ka link share karo to yahi card aata hai.
// (Overseas page bhi isi ke neeche hai, us ka preview bhi yahi.)
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";

export const alt = "Housing society payment plan and NOC status";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return SOCIETY_REGISTRY.map((s) => ({ slug: s.slug }));
}

const NOC_COLOR: Record<string, string> = {
  approved: "#34d399",
  government: "#38bdf8",
  partial: "#fbbf24",
  unconfirmed: "#fbbf24",
};

const expand = (t: string) => t.replace(/(\d(?:\.\d+)?)\s*M\b(?![-\w])/g, "$1 Marla").replace(/(\d(?:\.\d+)?)\s*K\b(?![-\w])/g, "$1 Kanal");

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SOCIETY_REGISTRY.find((x) => x.slug === slug);
  // Brand font (lib/og/fonts): bold naam
  const dir = join(process.cwd(), "lib/og/fonts");
  const [bold, medium] = await Promise.all([readFile(join(dir, "PlusJakartaSans-ExtraBold.ttf")), readFile(join(dir, "PlusJakartaSans-Medium.ttf"))]);
  const name = s?.name ?? "Housing society";
  const nameSize = name.length > 26 ? 60 : 76;

  // Daayen: plot map (ek plot orange)
  const cells = Array.from({ length: 24 }, (_, i) => i);
  const mine = s ? (s.slug.length * 7) % 24 : 9;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0f1311", color: "white", position: "relative", fontFamily: "Jakarta" }}>
        {/* plot map */}
        <div style={{ position: "absolute", right: -40, top: -30, width: 560, height: 690, display: "flex", flexWrap: "wrap", gap: 14, padding: 20, opacity: 0.9, transform: "rotate(-8deg)" }}>
          {cells.map((i) => (
            <div
              key={i}
              style={{
                width: 116,
                height: 92,
                borderRadius: 8,
                background: i === mine ? "#ff6a00" : i === 13 ? "rgba(52,211,153,0.18)" : "rgba(255,255,255,0.05)",
                border: i === mine ? "2px solid #ffb37a" : "2px solid rgba(255,255,255,0.12)",
              }}
            />
          ))}
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "linear-gradient(90deg, #0f1311 0%, #0f1311 48%, rgba(15,19,17,0.55) 75%, rgba(15,19,17,0.2) 100%)" }} />

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "58px 64px", width: "100%" }}>
          {/* brand */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 13, background: "#ff6a00", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="38" height="38" viewBox="0 0 64 64">
                <path fill="#fff" d="M32 5.5 3.5 29.6a3 3 0 0 0 1.9 5.3H11V56a3 3 0 0 0 3 3h12a2 2 0 0 0 2-2V42h8v15a2 2 0 0 0 2 2h12a3 3 0 0 0 3-3V34.9h5.6a3 3 0 0 0 1.9-5.3L32 5.5Z" />
              </svg>
            </div>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 800 }}>
              <span>Season</span>
              <span style={{ color: "#ff6a00" }}>Marketing</span>
            </div>
          </div>

          {/* naam + status */}
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 720 }}>
            <div style={{ fontSize: 26, color: "rgba(255,255,255,0.6)" }}>{s ? `${s.cityLabel} housing society` : "Housing society"}</div>
            <div style={{ fontSize: nameSize, fontWeight: 800, lineHeight: 1.04, marginTop: 10, letterSpacing: -1 }}>{name}</div>
            {s && (
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 22, fontSize: 24, color: "rgba(255,255,255,0.88)" }}>
                <div style={{ width: 14, height: 14, borderRadius: 7, background: NOC_COLOR[s.nocState] ?? "#fbbf24" }} />
                <span>{s.nocLabel.length > 52 ? `${s.nocLabel.slice(0, 50)}...` : s.nocLabel}</span>
              </div>
            )}
          </div>

          {/* price */}
          {s ? (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 40 }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 22, color: "rgba(255,255,255,0.55)" }}>Starts from</span>
                <span style={{ fontSize: 52, fontWeight: 800, color: "#ff8a33", marginTop: 4 }}>{s.startsFrom.value}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", paddingBottom: 8, maxWidth: 380 }}>
                <span style={{ fontSize: 22, color: "rgba(255,255,255,0.55)" }}>Plot sizes</span>
                <span style={{ fontSize: 24, marginTop: 4 }}>{expand(s.sizes).slice(0, 44)}</span>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 28, color: "rgba(255,255,255,0.7)" }}>Payment plans and NOC status</div>
          )}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Jakarta", data: bold, weight: 800, style: "normal" },
        { name: "Jakarta", data: medium, weight: 500, style: "normal" },
      ],
    }
  );
}