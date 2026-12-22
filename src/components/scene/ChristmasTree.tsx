import { LIGHTS, ORNAMENTS, SKIRTS, STARS, TREE_COLORS, type TreeDecor } from "@/lib/tree-decor";
import {
  BEADS,
  CX,
  FLOCK,
  GARLANDS,
  SKIRT,
  SKIRT_SHAPE,
  SNOW_CAPS,
  SNOW_GROUND,
  STAR,
  TIERS,
  starFacets,
} from "./tree-geometry";

const { outline: STAR_OUTLINE, facets: STAR_FACETS } = starFacets();

/**
 * The tree drawing. It is static (nothing inside animates — see TreeLights for
 * what moves), coloured by the tree's decorations. `p` prefixes every id so two
 * differently decorated trees can share a page (e.g. the planting preview).
 */
interface Props {
  decor: TreeDecor;
  p: string;
}

/** Shared <defs> for one tree. */
export function TreeDefs({ decor, p }: Props) {
  const tc = TREE_COLORS[decor.tree];
  const star = STARS[decor.star];
  const skirt = SKIRTS[decor.skirt];
  return (
    <defs>
      <linearGradient id={`${p}-body`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={tc.body[0]} />
        <stop offset="0.32" stopColor={tc.body[1]} />
        <stop offset="0.68" stopColor={tc.body[2]} />
        <stop offset="1" stopColor={tc.body[3]} />
      </linearGradient>
      <linearGradient id={`${p}-shade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#06190f" stopOpacity="0.55" />
        <stop offset="0.32" stopColor="#06190f" stopOpacity="0.08" />
        <stop offset="0.8" stopColor="#ffffff" stopOpacity="0" />
        <stop offset="1" stopColor="#bfe6cf" stopOpacity="0.12" />
      </linearGradient>
      <radialGradient id={`${p}-sheen`} cx="0.28" cy="0.55" r="0.55">
        <stop offset="0" stopColor={tc.sheen} stopOpacity="0.22" />
        <stop offset="1" stopColor={tc.sheen} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${p}-rim-shadow`} cx="0.5" cy="0.35" r="0.5">
        <stop offset="0" stopColor="#04140c" stopOpacity="0.55" />
        <stop offset="1" stopColor="#04140c" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${p}-trunk`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3c2416" />
        <stop offset="0.4" stopColor="#7a5236" />
        <stop offset="1" stopColor="#2c190e" />
      </linearGradient>
      <radialGradient id={`${p}-backlight`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
        <stop offset="0.55" stopColor="#fffaf0" stopOpacity="0.35" />
        <stop offset="1" stopColor="#fffaf0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${p}-floor`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#3a2e22" stopOpacity="0.32" />
        <stop offset="0.6" stopColor="#3a2e22" stopOpacity="0.1" />
        <stop offset="1" stopColor="#3a2e22" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${p}-skirt`} cx="0.42" cy="0.38" r="0.7">
        <stop offset="0" stopColor={skirt.colors[0]} />
        <stop offset="0.55" stopColor={skirt.colors[1]} />
        <stop offset="1" stopColor={skirt.colors[2]} />
      </radialGradient>
      <radialGradient id={`${p}-skirt-sheen`} cx="0.3" cy="0.3" r="0.45">
        <stop offset="0" stopColor={skirt.sheen} stopOpacity="0.28" />
        <stop offset="1" stopColor={skirt.sheen} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${p}-pom`} cx="0.38" cy="0.32" r="0.7">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.6" stopColor="#f1ebe0" />
        <stop offset="1" stopColor="#bdb2a0" />
      </radialGradient>
      <linearGradient id={`${p}-snow`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.7" stopColor="#f6f9fb" />
        <stop offset="1" stopColor="#d9e3ea" />
      </linearGradient>
      <radialGradient id={`${p}-snowfield`} cx="0.5" cy="0.38" r="0.62">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.7" stopColor="#f7f9fa" />
        <stop offset="1" stopColor="#e3e9ed" />
      </radialGradient>
      <radialGradient id={`${p}-bead`} cx="0.35" cy="0.3" r="0.7">
        <stop offset="0" stopColor="#fff6d2" />
        <stop offset="0.5" stopColor="#e2ad48" />
        <stop offset="1" stopColor="#8a5812" />
      </radialGradient>

      <linearGradient id={`${p}-star-light`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={star.light[0]} />
        <stop offset="1" stopColor={star.light[1]} />
      </linearGradient>
      <linearGradient id={`${p}-star-dark`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={star.dark[0]} />
        <stop offset="1" stopColor={star.dark[1]} />
      </linearGradient>

      {ORNAMENTS[decor.ornaments].colors.map(([light, base, dark], k) => (
        <radialGradient key={k} id={`${p}-b${k}`} cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor={light} />
          <stop offset="0.42" stopColor={base} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      ))}

      <radialGradient id="gift-shadow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#2a1d12" stopOpacity="0.45" />
        <stop offset="1" stopColor="#2a1d12" stopOpacity="0" />
      </radialGradient>

      {TIERS.map((t) => (
        <clipPath key={t.i} id={`${p}-clip-${t.i}`}>
          <path d={t.path} />
        </clipPath>
      ))}
    </defs>
  );
}

/** Soft daylight glow behind the tree. */
export function TreeBackdrop({ p }: { p: string }) {
  return <ellipse cx={CX} cy="430" rx="420" ry="460" fill={`url(#${p}-backlight)`} />;
}

/** Snowy floor (optional), floor shadow, tree skirt and its pom-pom trim. */
export function Ground({ decor, p }: Props) {
  const { cx, cy, rx, ry } = SKIRT;
  const skirt = SKIRTS[decor.skirt];
  return (
    <g>
      {decor.snow && (
        <g>
          <path d={SNOW_GROUND.path} transform="translate(0 6)" fill="#b9c6cf" opacity="0.35" />
          <path d={SNOW_GROUND.path} fill={`url(#${p}-snowfield)`} />
          {/* drifts peeking out from behind the skirt */}
          {SNOW_GROUND.mounds.map((m, k) => (
            <g key={k}>
              <ellipse cx={m.x} cy={m.y + 3} rx={m.rx} ry={m.ry} fill="#b9c6cf" opacity="0.3" />
              <ellipse cx={m.x} cy={m.y} rx={m.rx} ry={m.ry} fill={`url(#${p}-snow)`} />
            </g>
          ))}
        </g>
      )}
      <ellipse cx={cx} cy={cy + 22} rx={rx + 70} ry={ry + 34} fill={`url(#${p}-floor)`} opacity={decor.snow ? 0.6 : 1} />
      <path d={SKIRT_SHAPE.path} transform="translate(0 7)" fill={skirt.under} />
      <path d={SKIRT_SHAPE.path} fill={`url(#${p}-skirt)`} />
      <path d={SKIRT_SHAPE.path} fill={`url(#${p}-skirt-sheen)`} />
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx * 0.86}
        ry={ry * 0.84}
        fill="none"
        stroke={skirt.stitch}
        strokeOpacity="0.75"
        strokeWidth="2"
        strokeDasharray="7 6"
      />
      <ellipse cx={cx} cy={cy - 6} rx="58" ry="15" fill={skirt.hole} opacity="0.5" />
      {SKIRT_SHAPE.poms.map((pm, k) => (
        <circle key={k} cx={pm.x} cy={pm.y} r={pm.r} fill={`url(#${p}-pom)`} opacity={pm.back ? 0.9 : 1} />
      ))}
    </g>
  );
}

export function ChristmasTree({ decor, p }: Props) {
  const tc = TREE_COLORS[decor.tree];
  const bulbs = LIGHTS[decor.lights].colors;
  const star = STARS[decor.star];
  const tiersBottomUp = [...TIERS].reverse();
  return (
    <g>
      {/* trunk */}
      <path d={`M${CX - 24} 720 L${CX - 26} 796 Q${CX} 806 ${CX + 26} 796 L${CX + 24} 720 Z`} fill={`url(#${p}-trunk)`} />

      {tiersBottomUp.map((t) => {
        const garland = t.i > 0 ? GARLANDS[t.i - 1] : null;
        const below = TIERS[t.i + 1];
        const beads = t.i % 2 === 0 && t.i > 0 ? BEADS[t.i / 2 - 1] : null;
        const snow = SNOW_CAPS[t.i];
        return (
          <g key={t.i}>
            {/* shadow this tier casts onto the one below */}
            {below && (
              <g clipPath={`url(#${p}-clip-${below.i})`}>
                <ellipse cx={CX + 10} cy={t.yBot + t.ry * 0.9} rx={t.hw * 1.04} ry={t.ry * 2.4} fill={`url(#${p}-rim-shadow)`} />
              </g>
            )}

            <path d={t.path} fill={`url(#${p}-body)`} />
            <g clipPath={`url(#${p}-clip-${t.i})`}>
              <path d={t.pleatsLight} fill="none" stroke={tc.pleatLight} strokeOpacity="0.16" strokeWidth={1.6 + t.hw * 0.006} />
              <path d={t.pleats} fill="none" stroke={tc.deep} strokeOpacity="0.28" strokeWidth={2 + t.hw * 0.008} />
              <path d={t.path} fill={`url(#${p}-sheen)`} />
              <path d={t.path} fill={`url(#${p}-shade)`} />
              {decor.snow &&
                FLOCK.filter((fl) => fl.tier === t.i).map((fl, k) => (
                  <circle key={k} cx={fl.x} cy={fl.y} r={fl.r} fill="#ffffff" opacity={fl.o} />
                ))}
            </g>
            <path d={t.rim} fill="none" stroke={tc.rim} strokeOpacity="0.4" strokeWidth="2" strokeDasharray={`${t.hw * 1.3} 9999`} />

            {decor.snow && (
              <g>
                <path d={snow.d} transform="translate(0 2.5)" fill="#0b2a1e" opacity="0.16" />
                <path d={snow.d} fill={`url(#${p}-snow)`} />
                {snow.drips.map((dr, k) => (
                  <circle key={k} cx={dr.x} cy={dr.y} r={dr.r} fill="#f4f8fa" />
                ))}
              </g>
            )}

            {beads && (
              <g>
                {beads.map((b, k) => (
                  <circle key={k} cx={b.x} cy={b.y} r={b.r} fill={`url(#${p}-bead)`} />
                ))}
              </g>
            )}

            {garland && (
              <g>
                <path d={garland.wire} fill="none" stroke="#14231b" strokeOpacity="0.55" strokeWidth="1.4" />
                {garland.bulbs.map((b, k) => (
                  <g key={k} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.rot.toFixed(1)})`}>
                    <rect x={-b.r * 0.45} y={-b.r * 1.55} width={b.r * 0.9} height={b.r * 0.7} rx="0.6" fill="#2b2f2b" />
                    <ellipse rx={b.r * 0.78} ry={b.r} fill={bulbs[b.ci]} />
                    <ellipse cx={-b.r * 0.25} cy={-b.r * 0.3} rx={b.r * 0.22} ry={b.r * 0.38} fill="#fff" opacity="0.7" />
                  </g>
                ))}
              </g>
            )}
          </g>
        );
      })}

      {/* a little snow on the tip */}
      {decor.snow && (
        <path
          d={`M${CX - 13} ${TIERS[0].yTop + 16} Q${CX - 6} ${TIERS[0].yTop - 3} ${CX} ${TIERS[0].yTop - 1} Q${CX + 7} ${TIERS[0].yTop - 3} ${CX + 13} ${TIERS[0].yTop + 16} Q${CX} ${TIERS[0].yTop + 9} ${CX - 13} ${TIERS[0].yTop + 16}Z`}
          fill={`url(#${p}-snow)`}
        />
      )}

      {/* star */}
      <rect x={CX - 4} y={STAR.y + 14} width="8" height={TIERS[0].yTop - STAR.y - 10} rx="3" fill={star.dark[1]} />
      <path d={STAR_OUTLINE} fill={star.edge} stroke={star.edge} strokeWidth="5" strokeLinejoin="round" />
      {STAR_FACETS.map((s, k) => (
        <path key={k} d={s.d} fill={s.light ? `url(#${p}-star-light)` : `url(#${p}-star-dark)`} />
      ))}
    </g>
  );
}
