import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** A simple glowing tree illustration for social previews (rendered by next/og). */
export function renderOgImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  const lights = [
    [600, 190, "#ffd27a"],
    [560, 260, "#fff1cc"],
    [650, 300, "#ff6a5c"],
    [530, 350, "#ffd27a"],
    [610, 380, "#fff1cc"],
    [690, 410, "#ffd27a"],
    [500, 450, "#ff6a5c"],
    [580, 470, "#ffd27a"],
    [660, 480, "#fff1cc"],
    [720, 500, "#ffd27a"],
  ] as const;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "radial-gradient(circle at 70% 30%, #17295a 0%, #0b1631 45%, #050a17 100%)",
          color: "#f6f3ec",
          fontFamily: "serif",
          position: "relative",
        }}
      >
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <radialGradient id="aura">
              <stop offset="0" stopColor="#ffd58a" stopOpacity="0.45" />
              <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="tree" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2fae78" />
              <stop offset="1" stopColor="#063122" />
            </linearGradient>
          </defs>
          <g transform="translate(300 0)">
            <circle cx="600" cy="330" r="330" fill="url(#aura)" />
            <path d="M600 120 L700 260 L660 260 L760 400 L710 400 L820 550 L380 550 L490 400 L440 400 L540 260 L500 260 Z" fill="url(#tree)" />
            <rect x="580" y="550" width="40" height="50" fill="#4a2e18" />
            <ellipse cx="600" cy="600" rx="260" ry="26" fill="#e9eef8" opacity="0.85" />
            <path d="M600 70 L612 102 L646 104 L620 125 L628 158 L600 140 L572 158 L580 125 L554 104 L588 102 Z" fill="#f6d27c" />
            {lights.map(([x, y, c], i) => (
              <circle key={i} cx={x} cy={y} r="9" fill={c} />
            ))}
            <rect x="470" y="540" width="70" height="60" rx="4" fill="#b5182b" />
            <rect x="499" y="540" width="12" height="60" fill="#e4b95b" />
            <rect x="660" y="550" width="80" height="50" rx="4" fill="#d8b979" />
            <rect x="694" y="550" width="12" height="50" fill="#c3192f" />
          </g>
        </svg>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 70px",
            width: 640,
            height: "100%",
            position: "relative",
          }}
        >
          <div style={{ fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: "#e9c46a", display: "flex" }}>
            {eyebrow}
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.02, marginTop: 18, display: "flex", fontStyle: "italic" }}>{title}</div>
          <div style={{ fontSize: 30, marginTop: 22, color: "#f1e2bf", opacity: 0.85, display: "flex" }}>{subtitle}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
