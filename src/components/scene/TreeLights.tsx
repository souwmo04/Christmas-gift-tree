import type { CSSProperties } from "react";
import { memo } from "react";
import { LIGHTS, STARS, type TreeDecor } from "@/lib/tree-decor";
import { BAUBLES, GARLANDS, SCENE_H, SCENE_W, SPARKLES, STAR, type Bulb } from "./tree-geometry";

/**
 * Everything on the tree that moves, as small HTML layers laid over the SVG.
 *
 * Animating elements *inside* an SVG makes the browser restyle and repaint the
 * whole drawing every frame. Plain HTML elements animating only `opacity` and
 * `transform` run on the compositor instead: no main-thread work per frame.
 * The container must have the scene's aspect ratio (800 × 960).
 */

const px = (v: number) => `${((v / SCENE_W) * 100).toFixed(3)}%`;
const py = (v: number) => `${((v / SCENE_H) * 100).toFixed(3)}%`;

const box = (cx: number, cy: number, w: number, h: number, extra?: CSSProperties): CSSProperties => ({
  left: px(cx - w / 2),
  top: py(cy - h / 2),
  width: px(w),
  height: py(h),
  ...extra,
});

const GROUPS = 5;
const GROUP_TIMING: [dur: number, delay: number][] = [
  [2.6, 0],
  [3.4, -1.1],
  [4.2, -2.3],
  [3, -0.6],
  [3.8, -3],
];
/** Deal the bulbs into groups so neighbours (and same colours) rarely share one. */
const GLOW_GROUPS = (() => {
  const groups: Bulb[][] = Array.from({ length: GROUPS }, () => []);
  GARLANDS.forEach((g, gi) => g.bulbs.forEach((b, k) => groups[(k * 3 + gi * 2 + ((k * k) % 4)) % GROUPS].push(b)));
  return groups;
})();

const timing = (dur: number, delay: number) => ({ "--dur": `${dur}s`, "--delay": `${delay}s` }) as CSSProperties;

export const TreeLights = memo(function TreeLights({ decor, p }: { decor: TreeDecor; p: string }) {
  const colors = LIGHTS[decor.lights].colors;
  const glow = STARS[decor.star].glow;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* star glow */}
      <div
        className="fx-star absolute rounded-full"
        style={box(STAR.x, STAR.y, STAR.r * 4.6, STAR.r * 4.6, {
          background: `radial-gradient(closest-side, rgba(${glow},0.75), rgba(${glow},0.25) 40%, rgba(${glow},0) 100%)`,
        })}
      />

      {/* bulb glows: a hot core in a soft coloured halo. Bulbs are spread over a
          few groups that each twinkle on their own rhythm — a handful of
          animations instead of one per bulb, and still looks random. */}
      {GLOW_GROUPS.map((group, gi) => (
        <div key={gi} className="fx-twinkle absolute inset-0" style={timing(GROUP_TIMING[gi][0], GROUP_TIMING[gi][1])}>
          {group.map((b, k) => {
            const d = b.r * 6.4;
            const c = colors[b.ci];
            return (
              <div
                key={k}
                className="absolute rounded-full"
                style={{
                  ...box(b.x, b.y, d, d),
                  background: `radial-gradient(closest-side, rgba(255,255,255,0.95) 0 9%, ${c} 17%, ${c}73 32%, ${c}00 100%)`,
                }}
              />
            );
          })}
        </div>
      ))}

      {/* baubles, swaying from their hooks */}
      {BAUBLES.map((o, k) => {
        const w = o.r * 2 + 4;
        const h = o.len + o.r * 2.2 + 2;
        const cy = o.len + o.r * 1.18;
        return (
          <svg
            key={k}
            viewBox={`${-w / 2} 0 ${w} ${h}`}
            className="fx-sway absolute overflow-visible"
            style={{ left: px(o.hx - w / 2), top: py(o.hy), width: px(w), height: py(h), ...timing(o.dur, o.delay) }}
          >
            <line x1="0" y1="0" x2="0" y2={o.len} stroke="#b98d3c" strokeWidth="1.1" />
            <rect x={-o.r * 0.32} y={o.len - 1} width={o.r * 0.64} height={o.r * 0.42} rx="1" fill="#d8ae55" />
            <circle cx="0" cy={cy} r={o.r} fill={`url(#${p}-b${o.ci})`} />
            <ellipse
              cx={-o.r * 0.34}
              cy={cy - o.r * 0.36}
              rx={o.r * 0.26}
              ry={o.r * 0.16}
              transform={`rotate(-30 ${-o.r * 0.34} ${cy - o.r * 0.36})`}
              fill="#fff"
              opacity="0.85"
            />
          </svg>
        );
      })}

      {/* sparkles drifting around the tree */}
      {SPARKLES.map((s, k) => (
        <svg
          key={k}
          viewBox="-1 -1 2 2"
          className="fx-sparkle absolute"
          style={{ ...box(s.x, s.y, s.s * 2, s.s * 2), ...timing(s.dur, s.delay) }}
        >
          <path d="M0 -1 Q0 0 1 0 Q0 0 0 1 Q0 0 -1 0 Q0 0 0 -1Z" fill="#d6a443" />
        </svg>
      ))}
    </div>
  );
});
