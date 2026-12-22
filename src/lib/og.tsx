import { ImageResponse } from "next/og";
import { BAUBLES, GARLANDS, SKIRT_SHAPE, SNOW_CAPS, SNOW_GROUND, TIERS, starFacets } from "@/components/scene/tree-geometry";
import { DEFAULT_DECOR, LIGHTS, ORNAMENTS, SKIRTS, STARS, TREE_COLORS, type TreeDecor } from "@/lib/tree-decor";

export const OG_SIZE = { width: 1200, height: 630 };

const { outline: STAR } = starFacets();

/** Social preview card: the same tree as the site, on warm paper (rendered by next/og). */
export function renderOgImage({
  eyebrow,
  title,
  subtitle,
  decor = DEFAULT_DECOR,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  decor?: TreeDecor;
}) {
  const tiers = [...TIERS].reverse();
  const green = TREE_COLORS[decor.tree].body[1];
  const ornaments = ORNAMENTS[decor.ornaments].colors;
  const light = LIGHTS[decor.lights].colors[1];
  const star = STARS[decor.star];
  const skirt = SKIRTS[decor.skirt];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(180deg, #f6f3ec 0%, #ece5d8 100%)",
          color: "#1b231f",
          fontFamily: "serif",
          position: "relative",
        }}
      >
        {/* scene viewBox 800×960 scaled into the right half */}
        <svg width="520" height="624" viewBox="0 0 800 960" style={{ position: "absolute", right: 50, top: 6 }}>
          <defs>
            <radialGradient id="light">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="400" cy="430" rx="420" ry="460" fill="url(#light)" />
          {decor.snow && <path d={SNOW_GROUND.path} fill="#fbfcfc" />}
          <path d={SKIRT_SHAPE.path} fill={skirt.colors[1]} />
          {SKIRT_SHAPE.poms.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#f4efe6" />
          ))}
          <rect x="376" y="720" width="48" height="80" fill="#5c3b25" />
          {tiers.map((t) => (
            <g key={t.i}>
              <path d={t.path} fill={green} />
              <path d={t.rim} fill="none" stroke="#123a2b" strokeWidth="6" strokeOpacity="0.35" />
              {decor.snow && <path d={SNOW_CAPS[t.i].d} fill="#ffffff" />}
              {t.i > 0 && <path d={GARLANDS[t.i - 1].wire} fill="none" stroke={light} strokeWidth="5" strokeDasharray="2 16" strokeLinecap="round" />}
              {BAUBLES.filter((b) => b.tier === t.i).map((b, k) => (
                <circle key={k} cx={b.hx} cy={b.hy + b.len + b.r * 1.18} r={b.r * 1.1} fill={ornaments[b.ci][1]} />
              ))}
            </g>
          ))}
          <path d={STAR} fill={star.light[1]} stroke={star.edge} strokeWidth="4" strokeLinejoin="round" />
          <rect x="290" y="790" width="96" height="84" rx="4" fill="#b5182b" />
          <rect x="331" y="790" width="14" height="84" fill="#e4b95b" />
          <rect x="420" y="800" width="110" height="74" rx="4" fill="#b98a5c" />
          <rect x="468" y="800" width="14" height="74" fill="#e0a08a" />
        </svg>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "0 70px 90px",
            width: 660,
            height: "100%",
            position: "relative",
          }}
        >
          <div style={{ fontSize: 20, letterSpacing: 5, textTransform: "uppercase", color: "#858a84", display: "flex" }}>
            {eyebrow}
          </div>
          <div style={{ fontSize: 78, lineHeight: 1, marginTop: 18, display: "flex", letterSpacing: -2 }}>{title}</div>
          <div style={{ fontSize: 28, marginTop: 22, color: "#4f5751", display: "flex" }}>{subtitle}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
