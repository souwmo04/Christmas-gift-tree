import type { CSSProperties } from "react";
import {
  BAUBLES,
  CX,
  GARLANDS,
  SKIRT,
  SKIRT_SHAPE,
  SPARKLES,
  STAR,
  TIERS,
  starFacets,
  type BaubleColor,
} from "./tree-geometry";

const { outline: STAR_OUTLINE, facets: STAR_FACETS } = starFacets();

const BAUBLE: Record<BaubleColor, [light: string, base: string, dark: string]> = {
  red: ["#ff9d8c", "#d23f35", "#7a1513"],
  gold: ["#fff1bd", "#e0a945", "#8a5812"],
  ivory: ["#ffffff", "#efe7d8", "#a3967f"],
  navy: ["#9ab6ee", "#2d4b88", "#121f42"],
  blush: ["#fff2ef", "#e9a3a1", "#9c5557"],
};

const anim = (dur: number, delay: number, extra?: CSSProperties) =>
  ({ "--dur": `${dur}s`, "--delay": `${delay}s`, ...extra }) as CSSProperties;

/** Shared <defs> for the scene. */
export function TreeDefs() {
  return (
    <defs>
      <linearGradient id="tr-body" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#2f7c59" />
        <stop offset="0.32" stopColor="#246c4d" />
        <stop offset="0.68" stopColor="#1a553d" />
        <stop offset="1" stopColor="#0f3828" />
      </linearGradient>
      <linearGradient id="tr-shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#06190f" stopOpacity="0.55" />
        <stop offset="0.32" stopColor="#06190f" stopOpacity="0.08" />
        <stop offset="0.8" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#bfe6cf" stopOpacity="0.12" />
      </linearGradient>
      <radialGradient id="tr-sheen" cx="0.28" cy="0.55" r="0.55">
        <stop offset="0" stopColor="#c8f0d6" stopOpacity="0.22" />
        <stop offset="1" stopColor="#c8f0d6" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tr-rim-shadow" cx="0.5" cy="0.35" r="0.5">
        <stop offset="0" stopColor="#04140c" stopOpacity="0.55" />
        <stop offset="1" stopColor="#04140c" stopOpacity="0" />
      </radialGradient>

      <linearGradient id="tr-trunk" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3c2416" />
        <stop offset="0.4" stopColor="#7a5236" />
        <stop offset="1" stopColor="#2c190e" />
      </linearGradient>

      <radialGradient id="tr-backlight" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
        <stop offset="0.55" stopColor="#fffaf0" stopOpacity="0.35" />
        <stop offset="1" stopColor="#fffaf0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tr-floor" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#3a2e22" stopOpacity="0.32" />
        <stop offset="0.6" stopColor="#3a2e22" stopOpacity="0.1" />
        <stop offset="1" stopColor="#3a2e22" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tr-velvet" cx="0.42" cy="0.38" r="0.7">
        <stop offset="0" stopColor="#c23a35" />
        <stop offset="0.55" stopColor="#9c2329" />
        <stop offset="1" stopColor="#5e1219" />
      </radialGradient>
      <radialGradient id="tr-velvet-sheen" cx="0.3" cy="0.3" r="0.45">
        <stop offset="0" stopColor="#ffd7cc" stopOpacity="0.28" />
        <stop offset="1" stopColor="#ffd7cc" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tr-pom" cx="0.38" cy="0.32" r="0.7">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.6" stopColor="#f1ebe0" />
        <stop offset="1" stopColor="#bdb2a0" />
      </radialGradient>

      <linearGradient id="tr-star-light" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff4c6" />
        <stop offset="1" stopColor="#e7b54e" />
      </linearGradient>
      <linearGradient id="tr-star-dark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d79c32" />
        <stop offset="1" stopColor="#9a6514" />
      </linearGradient>
      <radialGradient id="tr-star-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd98a" stopOpacity="0.75" />
        <stop offset="0.4" stopColor="#ffd98a" stopOpacity="0.25" />
        <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
      </radialGradient>

      {Object.entries(BAUBLE).map(([k, [light, base, dark]]) => (
        <radialGradient key={k} id={`tr-b-${k}`} cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor={light} />
          <stop offset="0.42" stopColor={base} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      ))}

      {["#e8463c", "#f4b640", "#3f8fd6", "#ef7fa6", "#fff1cf", "#45b37b"].map((c) => (
        <radialGradient key={c} id={`tr-halo-${c.slice(1)}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={c} stopOpacity="0.9" />
          <stop offset="1" stopColor={c} stopOpacity="0" />
        </radialGradient>
      ))}

      <radialGradient id="gift-shadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#2a1d12" stopOpacity="0.45" />
        <stop offset="1" stopColor="#2a1d12" stopOpacity="0" />
      </radialGradient>

      {TIERS.map((t) => (
        <clipPath key={t.i} id={`tr-clip-${t.i}`}>
          <path d={t.path} />
        </clipPath>
      ))}
    </defs>
  );
}

/** Soft daylight glow behind the tree. */
export function TreeBackdrop() {
  return <ellipse cx={CX} cy="430" rx="420" ry="460" fill="url(#tr-backlight)" />;
}

/** Floor shadow, velvet tree skirt and its pom-pom trim. */
export function Ground() {
  const { cx, cy, rx, ry } = SKIRT;
  return (
    <g>
      <ellipse cx={cx} cy={cy + 22} rx={rx + 70} ry={ry + 34} fill="url(#tr-floor)" />
      <path d={SKIRT_SHAPE.path} transform="translate(0 7)" fill="#4a0f14" />
      <path d={SKIRT_SHAPE.path} fill="url(#tr-velvet)" />
      <path d={SKIRT_SHAPE.path} fill="url(#tr-velvet-sheen)" />
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx * 0.86}
        ry={ry * 0.84}
        fill="none"
        stroke="#f0cf86"
        strokeOpacity="0.75"
        strokeWidth="2"
        strokeDasharray="7 6"
      />
      <ellipse cx={cx} cy={cy - 6} rx="58" ry="15" fill="#3a0b10" opacity="0.5" />
      {SKIRT_SHAPE.poms.map((p, k) => (
        <circle key={k} cx={p.x} cy={p.y} r={p.r} fill="url(#tr-pom)" opacity={p.back ? 0.9 : 1} />
      ))}
    </g>
  );
}

export function ChristmasTree() {
  const tiersBottomUp = [...TIERS].reverse();
  return (
    <g>
      {/* trunk */}
      <path d={`M${CX - 24} 720 L${CX - 26} 796 Q${CX} 806 ${CX + 26} 796 L${CX + 24} 720 Z`} fill="url(#tr-trunk)" />

      {tiersBottomUp.map((t) => {
        const garland = t.i > 0 ? GARLANDS[t.i - 1] : null;
        const below = TIERS[t.i + 1];
        return (
          <g key={t.i}>
            {/* shadow this tier casts onto the one below */}
            {below && (
              <g clipPath={`url(#tr-clip-${below.i})`}>
                <ellipse cx={CX + 10} cy={t.yBot + t.ry * 0.9} rx={t.hw * 1.04} ry={t.ry * 2.4} fill="url(#tr-rim-shadow)" />
              </g>
            )}

            <path d={t.path} fill="url(#tr-body)" />
            <g clipPath={`url(#tr-clip-${t.i})`}>
              <path d={t.pleatsLight} fill="none" stroke="#9fd8b5" strokeOpacity="0.16" strokeWidth={1.6 + t.hw * 0.006} />
              <path d={t.pleats} fill="none" stroke="#061d12" strokeOpacity="0.28" strokeWidth={2 + t.hw * 0.008} />
              <path d={t.path} fill="url(#tr-sheen)" />
              <path d={t.path} fill="url(#tr-shade)" />
            </g>
            <path d={t.rim} fill="none" stroke="#7cc39b" strokeOpacity="0.4" strokeWidth="2" strokeDasharray={`${t.hw * 1.3} 9999`} />

            {garland && (
              <g>
                <path d={garland.wire} fill="none" stroke="#14231b" strokeOpacity="0.55" strokeWidth="1.4" />
                {garland.bulbs.map((b, k) => (
                  <g key={k}>
                    <circle
                      className="bulb-halo"
                      style={anim(b.dur, b.delay)}
                      cx={b.x}
                      cy={b.y}
                      r={b.r * 3.2}
                      fill={`url(#tr-halo-${b.color.slice(1)})`}
                    />
                    <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.rot.toFixed(1)})`}>
                      <rect x={-b.r * 0.45} y={-b.r * 1.55} width={b.r * 0.9} height={b.r * 0.7} rx="0.6" fill="#2b2f2b" />
                      <ellipse className="bulb" style={anim(b.dur, b.delay)} rx={b.r * 0.78} ry={b.r} fill={b.color} />
                      <ellipse cx={-b.r * 0.25} cy={-b.r * 0.3} rx={b.r * 0.22} ry={b.r * 0.38} fill="#fff" opacity="0.7" />
                    </g>
                  </g>
                ))}
              </g>
            )}

            {BAUBLES.filter((o) => o.tier === t.i).map((o, k) => (
              <g key={k} className="sway" style={anim(o.dur, o.delay, { transformOrigin: `${o.hx}px ${o.hy}px` })}>
                <line x1={o.hx} y1={o.hy} x2={o.hx} y2={o.hy + o.len} stroke="#b98d3c" strokeWidth="1.1" />
                <rect x={o.hx - o.r * 0.32} y={o.hy + o.len - 1} width={o.r * 0.64} height={o.r * 0.42} rx="1" fill="#d8ae55" />
                <circle cx={o.hx} cy={o.hy + o.len + o.r * 1.18} r={o.r} fill={`url(#tr-b-${o.color})`} />
                <ellipse
                  cx={o.hx - o.r * 0.34}
                  cy={o.hy + o.len + o.r * 0.82}
                  rx={o.r * 0.26}
                  ry={o.r * 0.16}
                  transform={`rotate(-30 ${o.hx - o.r * 0.34} ${o.hy + o.len + o.r * 0.82})`}
                  fill="#fff"
                  opacity="0.85"
                />
              </g>
            ))}
          </g>
        );
      })}

      {/* star */}
      <circle className="star-glow" cx={STAR.x} cy={STAR.y} r={STAR.r * 2.3} fill="url(#tr-star-glow)" />
      <rect x={CX - 4} y={STAR.y + 14} width="8" height={TIERS[0].yTop - STAR.y - 10} rx="3" fill="#a9782a" />
      <path d={STAR_OUTLINE} fill="#b77d22" stroke="#b77d22" strokeWidth="5" strokeLinejoin="round" />
      {STAR_FACETS.map((s, k) => (
        <path key={k} d={s.d} fill={s.light ? "url(#tr-star-light)" : "url(#tr-star-dark)"} />
      ))}

      {/* sparkles */}
      {SPARKLES.map((s, k) => (
        <path
          key={k}
          className="sparkle"
          style={anim(s.dur, s.delay)}
          d={`M${s.x} ${s.y - s.s} Q${s.x} ${s.y} ${s.x + s.s} ${s.y} Q${s.x} ${s.y} ${s.x} ${s.y + s.s} Q${s.x} ${s.y} ${s.x - s.s} ${s.y} Q${s.x} ${s.y} ${s.x} ${s.y - s.s}Z`}
          fill="#d6a443"
        />
      ))}
    </g>
  );
}
