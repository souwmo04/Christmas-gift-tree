import type { CSSProperties } from "react";
import {
  FAIRY_DUST,
  GARLANDS,
  GROUND_BACK,
  GROUND_FRONT,
  LIGHTS,
  ORNAMENTS,
  SNOW_SPARKLES,
  STAR,
  STAR_RAYS,
  TIERS,
  WIRES,
  starFacets,
  type LightColor,
  type OrnamentColor,
} from "./tree-geometry";

const { outline: STAR_OUTLINE, facets: STAR_FACETS } = starFacets();

const ORNAMENT_FILL: Record<OrnamentColor, string> = {
  red: "url(#orn-red)",
  gold: "url(#orn-gold)",
  champagne: "url(#orn-champagne)",
  pearl: "url(#orn-pearl)",
  berry: "url(#orn-berry)",
};

const LIGHT_GLOW: Record<LightColor, string> = {
  gold: "url(#glow-gold)",
  warm: "url(#glow-warm)",
  red: "url(#glow-red)",
};

const LIGHT_CORE: Record<LightColor, string> = {
  gold: "#ffe3a0",
  warm: "#fff7e0",
  red: "#ffb1a3",
};

const anim = (dur: number, delay: number) => ({ "--dur": `${dur}s`, "--delay": `${delay}s` }) as CSSProperties;

/** Shared <defs> for the scene. */
export function TreeDefs() {
  return (
    <defs>
      <linearGradient id="foliage" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2fae78" />
        <stop offset="0.38" stopColor="#168458" />
        <stop offset="0.78" stopColor="#0b5139" />
        <stop offset="1" stopColor="#063122" />
      </linearGradient>
      <linearGradient id="foliage-side" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#ffd98a" stopOpacity="0.16" />
        <stop offset="0.42" stopColor="#ffd98a" stopOpacity="0.04" />
        <stop offset="0.7" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#01110b" stopOpacity="0.45" />
      </linearGradient>
      <radialGradient id="foliage-heart" cx="0.5" cy="0.62" r="0.55">
        <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.22" />
        <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
      </radialGradient>

      <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#2b190d" />
        <stop offset="0.45" stopColor="#6d4527" />
        <stop offset="1" stopColor="#24140a" />
      </linearGradient>

      <radialGradient id="aura" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd58a" stopOpacity="0.34" />
        <stop offset="0.45" stopColor="#f2b45a" stopOpacity="0.12" />
        <stop offset="1" stopColor="#f2b45a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="aura-green" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#2fd38f" stopOpacity="0.14" />
        <stop offset="1" stopColor="#2fd38f" stopOpacity="0" />
      </radialGradient>

      <radialGradient id="glow-gold">
        <stop offset="0" stopColor="#ffe09a" stopOpacity="1" />
        <stop offset="0.25" stopColor="#ffc44d" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="glow-warm">
        <stop offset="0" stopColor="#fff8e6" stopOpacity="1" />
        <stop offset="0.25" stopColor="#ffe6b0" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ffdca0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="glow-red">
        <stop offset="0" stopColor="#ffc2b5" stopOpacity="1" />
        <stop offset="0.25" stopColor="#ff5a4a" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ff3b30" stopOpacity="0" />
      </radialGradient>

      <radialGradient id="orn-red" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#ff8a8a" />
        <stop offset="0.35" stopColor="#d11d35" />
        <stop offset="1" stopColor="#5e0613" />
      </radialGradient>
      <radialGradient id="orn-berry" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#ff9fb4" />
        <stop offset="0.4" stopColor="#a1173d" />
        <stop offset="1" stopColor="#40061a" />
      </radialGradient>
      <radialGradient id="orn-gold" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#fff4c9" />
        <stop offset="0.35" stopColor="#e7b84f" />
        <stop offset="1" stopColor="#7a5414" />
      </radialGradient>
      <radialGradient id="orn-champagne" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.4" stopColor="#ecd9ae" />
        <stop offset="1" stopColor="#8f7547" />
      </radialGradient>
      <radialGradient id="orn-pearl" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.45" stopColor="#dfe6ef" />
        <stop offset="1" stopColor="#6d7a8f" />
      </radialGradient>

      <linearGradient id="star-fill" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fffbe8" />
        <stop offset="0.5" stopColor="#f6d27c" />
        <stop offset="1" stopColor="#c98f2a" />
      </linearGradient>
      <radialGradient id="star-glow">
        <stop offset="0" stopColor="#fff8e0" stopOpacity="0.95" />
        <stop offset="0.18" stopColor="#ffd78a" stopOpacity="0.55" />
        <stop offset="0.5" stopColor="#ffbe55" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ffbe55" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ray" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff4d0" stopOpacity="0.7" />
        <stop offset="1" stopColor="#fff4d0" stopOpacity="0" />
      </linearGradient>

      <linearGradient id="snow-ground" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eef3fb" />
        <stop offset="0.3" stopColor="#bccbe2" />
        <stop offset="0.75" stopColor="#5d6f93" />
        <stop offset="1" stopColor="#1a2748" />
      </linearGradient>
      <linearGradient id="snow-ground-back" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#b7c6df" />
        <stop offset="0.5" stopColor="#5d6f93" />
        <stop offset="1" stopColor="#1a2748" />
      </linearGradient>
      <radialGradient id="ground-warmth" cx="0.5" cy="0.2" r="0.6">
        <stop offset="0" stopColor="#ffcf86" stopOpacity="0.55" />
        <stop offset="0.5" stopColor="#ffb75a" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ffb75a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="skirt" cx="0.5" cy="0.4" r="0.6">
        <stop offset="0" stopColor="#c11d33" />
        <stop offset="0.7" stopColor="#8a1023" />
        <stop offset="1" stopColor="#5a0815" />
      </radialGradient>
      <radialGradient id="gift-glow">
        <stop offset="0" stopColor="#ffd88f" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ffd88f" stopOpacity="0" />
      </radialGradient>

      <radialGradient id="ground-fade" cx="0.5" cy="0.52" r="0.5">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="0.62" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      {TIERS.map((t, i) => (
        <clipPath key={i} id={`tier-clip-${i}`}>
          <path d={t.path} />
        </clipPath>
      ))}
      <mask id="ground-mask" maskUnits="userSpaceOnUse" x="0" y="650" width="800" height="310">
        <rect x="0" y="650" width="800" height="310" fill="url(#ground-fade)" />
      </mask>
    </defs>
  );
}

/** Aura, light rays behind the tree and the star glow. */
export function TreeBackdrop() {
  return (
    <g aria-hidden>
      <ellipse cx="400" cy="420" rx="420" ry="470" fill="url(#aura)" className="pulse-glow" />
      <ellipse cx="400" cy="520" rx="330" ry="360" fill="url(#aura-green)" />
      <circle cx={STAR.x} cy={STAR.y} r="150" fill="url(#star-glow)" className="pulse-glow" />
    </g>
  );
}

export function Ground() {
  return (
    <g aria-hidden mask="url(#ground-mask)">
      <path d={GROUND_BACK} fill="url(#snow-ground-back)" className="snow-grow" />
      <path d={GROUND_FRONT} fill="url(#snow-ground)" className="snow-grow" />
      <ellipse cx="400" cy="800" rx="420" ry="150" fill="url(#ground-warmth)" />
      {SNOW_SPARKLES.map((s, i) => (
        <path
          key={i}
          className="sparkle"
          style={anim(s.dur, s.delay)}
          d={`M${s.x} ${s.y - s.s} L${s.x + s.s * 0.25} ${s.y} L${s.x} ${s.y + s.s} L${s.x - s.s * 0.25} ${s.y} Z M${s.x - s.s} ${s.y} L${s.x} ${s.y + s.s * 0.25} L${s.x + s.s} ${s.y} L${s.x} ${s.y - s.s * 0.25} Z`}
          fill="#ffffff"
        />
      ))}
    </g>
  );
}

function Bulb({ l, small = false }: { l: (typeof LIGHTS)[number]; small?: boolean }) {
  return (
    <g>
      <circle
        cx={l.x}
        cy={l.y}
        r={l.r * (small ? 4.2 : 4.6)}
        fill={LIGHT_GLOW[l.color]}
        className="light-glow"
        style={anim(l.dur, l.delay)}
      />
      <circle
        cx={l.x}
        cy={l.y}
        r={l.r}
        fill={LIGHT_CORE[l.color]}
        className="light-core"
        style={anim(l.dur, l.delay)}
      />
    </g>
  );
}

/** The full tree, from trunk to star. Pure SVG + CSS animation. */
export function ChristmasTree() {
  return (
    <g>
      {/* trunk + skirt */}
      <rect x="377" y="680" width="46" height="118" rx="6" fill="url(#trunk)" />
      <ellipse cx="400" cy="806" rx="236" ry="44" fill="#000" opacity="0.35" />
      <ellipse cx="400" cy="800" rx="232" ry="42" fill="url(#skirt)" />
      <ellipse
        cx="400"
        cy="800"
        rx="214"
        ry="35"
        fill="none"
        stroke="#e9c46a"
        strokeWidth="1.6"
        strokeDasharray="1 6"
        strokeLinecap="round"
        opacity="0.85"
      />
      <ellipse cx="400" cy="800" rx="232" ry="42" fill="none" stroke="#f4efe4" strokeWidth="6" opacity="0.92" />

      {/* foliage tiers, bottom first so upper tiers overlap */}
      {[...TIERS].reverse().map((t, i) => (
        <g key={i}>
          <path d={t.path} fill="url(#foliage)" />
          <path d={t.needlesDark} stroke="#04271a" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <path d={t.needlesLight} stroke="#5fd39c" strokeWidth="1.3" strokeLinecap="round" opacity="0.32" />
          <path d={t.path} fill="url(#foliage-side)" />
          <path d={t.path} fill="url(#foliage-heart)" />
          <path d={t.snow} fill="#ffffff" opacity="0.18" transform="translate(0 -1.5) scale(1 1)" />
          <path d={t.snow} fill="#eef4ff" opacity="0.78" />
          {/* shadow this tier casts on the one beneath is drawn by the next iteration's tier,
              so draw the shadow of the tier *above* here */}
          {i < TIERS.length - 1 && (
            <path
              d={TIERS[TIERS.length - 2 - i].shadowPath}
              fill="#01170f"
              opacity="0.4"
              clipPath={`url(#tier-clip-${TIERS.length - 1 - i})`}
            />
          )}
        </g>
      ))}

      {/* bead garlands */}
      {GARLANDS.map((g, i) => (
        <g key={i}>
          <path d={g.d} fill="none" stroke="#ffd27a" strokeWidth="7" opacity="0.12" />
          <path
            d={g.d}
            fill="none"
            stroke="#f3d27e"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeDasharray="0.1 7.5"
          />
        </g>
      ))}

      {/* ornaments */}
      {ORNAMENTS.map((o, i) => (
        <g
          key={i}
          className="sway"
          style={{ ...anim(o.dur, o.delay), transformOrigin: `${o.hx}px ${o.hy}px` }}
        >
          <line x1={o.hx} y1={o.hy} x2={o.x} y2={o.y - o.r} stroke="#e9c46a" strokeWidth="0.8" opacity="0.7" />
          <circle cx={o.x} cy={o.y} r={o.r * 1.9} fill="url(#gift-glow)" opacity="0.5" />
          <rect x={o.x - o.r * 0.32} y={o.y - o.r - 3.5} width={o.r * 0.64} height="4.5" rx="1" fill="#d7ad55" />
          <circle cx={o.x} cy={o.y} r={o.r} fill={ORNAMENT_FILL[o.color]} />
          <ellipse
            cx={o.x - o.r * 0.36}
            cy={o.y - o.r * 0.38}
            rx={o.r * 0.28}
            ry={o.r * 0.18}
            fill="#fff"
            opacity="0.75"
            transform={`rotate(-35 ${o.x - o.r * 0.36} ${o.y - o.r * 0.38})`}
          />
          <path
            d={`M${o.x - o.r * 0.62} ${o.y + o.r * 0.42} Q${o.x} ${o.y + o.r * 0.9} ${o.x + o.r * 0.62} ${o.y + o.r * 0.42}`}
            fill="none"
            stroke="#ffe7b0"
            strokeWidth="0.8"
            opacity="0.45"
          />
        </g>
      ))}

      {/* fairy-light wires + bulbs */}
      {WIRES.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#0a2a1c" strokeWidth="1" opacity="0.6" />
      ))}
      {FAIRY_DUST.map((l, i) => (
        <Bulb key={`d${i}`} l={l} small />
      ))}
      {LIGHTS.map((l, i) => (
        <Bulb key={i} l={l} />
      ))}

      {/* star */}
      <g aria-hidden>
        <g className="star-rays" opacity="0.8">
          {STAR_RAYS.map((d, i) => (
            <path key={i} d={d} fill="#fff1c8" opacity={i % 2 === 0 ? 0.32 : 0.22} />
          ))}
        </g>
        <g className="star-rays-reverse" opacity="0.5">
          {STAR_RAYS.filter((_, i) => i % 2 === 1).map((d, i) => (
            <path key={i} d={d} fill="#ffe3a0" opacity="0.3" transform={`rotate(13 ${STAR.x} ${STAR.y})`} />
          ))}
        </g>
        <circle cx={STAR.x} cy={STAR.y} r="44" fill="url(#glow-gold)" className="pulse-glow" opacity="0.8" />
        <path d={STAR_OUTLINE} fill="url(#star-fill)" stroke="#fff3cc" strokeWidth="1.4" strokeLinejoin="round" />
        {STAR_FACETS.map((fct, i) => (
          <path key={i} d={fct.d} fill={fct.light ? "#fff7da" : "#b98227"} opacity={fct.light ? 0.38 : 0.28} />
        ))}
        <circle cx={STAR.x} cy={STAR.y} r="4" fill="#fffef5" />
        <path
          d={`M${STAR.x} ${STAR.y - 22} L${STAR.x + 1.6} ${STAR.y} L${STAR.x} ${STAR.y + 22} L${STAR.x - 1.6} ${STAR.y} Z M${STAR.x - 22} ${STAR.y} L${STAR.x} ${STAR.y + 1.6} L${STAR.x + 22} ${STAR.y} L${STAR.x} ${STAR.y - 1.6} Z`}
          fill="#fffef5"
          opacity="0.9"
          className="pulse-glow"
        />
      </g>
    </g>
  );
}
