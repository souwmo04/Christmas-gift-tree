/**
 * Deterministic, procedurally generated geometry for the Christmas tree.
 * Computed once at module load with a seeded RNG, so server and client
 * render identical markup (no hydration mismatches).
 *
 * Scene coordinate system: viewBox 0 0 800 960, tree centred at x = 400.
 */

export const SCENE_W = 800;
export const SCENE_H = 960;
export const CX = 400;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(20261225);
const between = (a: number, b: number) => a + (b - a) * rnd();
const f = (n: number) => Math.round(n * 10) / 10;

type Pt = { x: number; y: number };

export interface Tier {
  apex: number;
  bottom: number;
  hw: number;
  path: string;
  shadowPath: string;
  needlesLight: string;
  needlesDark: string;
  snow: string;
  tips: Pt[];
}

/** top → bottom */
const TIER_SPECS = [
  { apex: 96, bottom: 205, hw: 62 },
  { apex: 140, bottom: 300, hw: 106 },
  { apex: 205, bottom: 400, hw: 150 },
  { apex: 285, bottom: 505, hw: 194 },
  { apex: 372, bottom: 612, hw: 238 },
  { apex: 462, bottom: 722, hw: 282 },
];

/** Half-width of a tier at height y (linear cone approximation). */
export function halfWidthAt(t: { apex: number; bottom: number; hw: number }, y: number) {
  return ((y - t.apex) / (t.bottom - t.apex)) * t.hw;
}

function buildTier(spec: (typeof TIER_SPECS)[number]): Tier {
  const { apex, bottom, hw } = spec;
  const apexPt = { x: CX, y: apex };
  const right = { x: CX + hw, y: bottom - 6 };
  const left = { x: CX - hw, y: bottom - 6 };

  // jagged sides: little branch tips pointing outward/down
  const side = (from: Pt, to: Pt, dir: 1 | -1) => {
    const segs = Math.max(3, Math.round((to.y - from.y) / 34));
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);
    const nx = (dy / len) * dir;
    const ny = (-dx / len) * dir;
    let d = "";
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const tm = (i - 0.55) / segs;
      const out = i === segs ? 0 : between(5, 10);
      const end = { x: from.x + dx * t + nx * out, y: from.y + dy * t + ny * out + (i === segs ? 0 : 5) };
      const ctrl = { x: from.x + dx * tm - nx * 4, y: from.y + dy * tm - ny * 4 };
      d += ` Q${f(ctrl.x)} ${f(ctrl.y)} ${f(end.x)} ${f(end.y)}`;
    }
    return d;
  };

  // scalloped bottom edge: drooping bough tips
  const n = Math.max(3, Math.round((hw * 2) / 52));
  const tips: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const x = CX + hw - (i / n) * hw * 2;
    const edge = i === 0 || i === n;
    tips.push({ x: edge ? x : x + between(-6, 6), y: edge ? bottom - 6 : bottom + between(3, 14) });
  }
  let bottomEdge = "";
  const valleys: Pt[] = [];
  for (let i = 1; i < tips.length; i++) {
    const a = tips[i - 1];
    const b = tips[i];
    const v = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - between(14, 24) };
    valleys.push(v);
    bottomEdge += ` Q${f(v.x)} ${f(v.y)} ${f(b.x)} ${f(b.y)}`;
  }

  // rightSide goes apex → right corner (outward = +x), leftSide corner → apex
  const rightSide = side(apexPt, right, 1);
  const leftSide = side(left, apexPt, 1);
  const path = `M${CX} ${apex}${rightSide}${bottomEdge}${leftSide} Z`;

  // shadow cast onto the tier below: bottom edge, nudged down
  let shadowPath = `M${f(right.x)} ${f(right.y - 30)} L${f(right.x)} ${f(right.y + 10)}`;
  for (let i = 1; i < tips.length; i++) {
    const v = valleys[i - 1];
    const b = tips[i];
    shadowPath += ` Q${f(v.x)} ${f(v.y + 16)} ${f(b.x)} ${f(b.y + 16)}`;
  }
  shadowPath += ` L${f(left.x)} ${f(left.y - 30)} Z`;

  // needle texture — many short strokes merged into two paths
  let needlesLight = "";
  let needlesDark = "";
  const count = Math.round(hw * 1.35);
  for (let i = 0; i < count; i++) {
    const y = between(apex + 14, bottom - 4);
    const w = halfWidthAt(spec, y) * 0.92;
    const x = CX + between(-w, w);
    const dir = x >= CX ? 1 : -1;
    const len = between(7, 15);
    const seg = ` M${f(x)} ${f(y)} l${f(dir * len * 0.65)} ${f(len * 0.55)}`;
    if (rnd() < 0.55) needlesLight += seg;
    else needlesDark += seg;
  }

  // snow resting on the boughs: tapered crescents just above the bottom edge
  let snow = "";
  for (let i = 1; i < tips.length; i++) {
    if (rnd() < 0.5) continue;
    const a = tips[i - 1];
    const b = tips[i];
    const v = valleys[i - 1];
    const trim = between(0.18, 0.3);
    const ax = a.x - (a.x - b.x) * trim;
    const bx = b.x + (a.x - b.x) * trim;
    const ay = a.y - 13 - (a.y - v.y) * trim * 0.8;
    const by = b.y - 13 - (b.y - v.y) * trim * 0.8;
    const lift = between(7, 10);
    const thick = between(2.6, 4.2);
    snow += ` M${f(ax)} ${f(ay)} Q${f(v.x)} ${f(v.y - lift - thick)} ${f(bx)} ${f(by)} Q${f(v.x)} ${f(v.y - lift + thick)} ${f(ax)} ${f(ay)} Z`;
  }

  return { ...spec, path, shadowPath, needlesLight, needlesDark, snow, tips };
}

export const TIERS: Tier[] = TIER_SPECS.map(buildTier);

/* ── Garlands & light strings ──────────────────────────────────── */

export interface Swag {
  d: string;
  p0: Pt;
  c: Pt;
  p1: Pt;
}

function swagOn(tierIndex: number, frac: number, tilt: number, sag: number): Swag {
  const t = TIER_SPECS[tierIndex];
  const yMid = t.apex + (t.bottom - t.apex) * frac;
  const y0 = yMid - tilt;
  const y1 = yMid + tilt;
  const p0 = { x: CX - halfWidthAt(t, y0) * 0.97, y: y0 };
  const p1 = { x: CX + halfWidthAt(t, y1) * 0.97, y: y1 };
  const c = { x: CX + between(-20, 20), y: Math.max(y0, y1) + sag };
  return { d: `M${f(p0.x)} ${f(p0.y)} Q${f(c.x)} ${f(c.y)} ${f(p1.x)} ${f(p1.y)}`, p0, c, p1 };
}

const quad = (s: Swag, t: number): Pt => ({
  x: (1 - t) ** 2 * s.p0.x + 2 * (1 - t) * t * s.c.x + t ** 2 * s.p1.x,
  y: (1 - t) ** 2 * s.p0.y + 2 * (1 - t) * t * s.c.y + t ** 2 * s.p1.y,
});

/** Bead garlands (gold), alternating tilt for a spiral feel. */
export const GARLANDS: Swag[] = TIER_SPECS.slice(1).map((_, i) =>
  swagOn(i + 1, 0.74, (i % 2 === 0 ? 1 : -1) * 16, 26 + i * 4),
);

/** Fairy-light wires. */
const LIGHT_STRINGS: { swag: Swag; bulbs: number }[] = [];
TIER_SPECS.forEach((t, i) => {
  LIGHT_STRINGS.push({ swag: swagOn(i, 0.5, (i % 2 ? 1 : -1) * 12, 20 + i * 3), bulbs: 5 + i * 2 });
  if (i >= 2) {
    LIGHT_STRINGS.push({ swag: swagOn(i, 0.86, (i % 2 ? -1 : 1) * 10, 18 + i * 3), bulbs: 6 + i * 2 });
  }
});
export const WIRES = LIGHT_STRINGS.map((l) => l.swag.d);

export type LightColor = "gold" | "warm" | "red";

export interface Light {
  x: number;
  y: number;
  r: number;
  color: LightColor;
  dur: number;
  delay: number;
}

function lightColor(): LightColor {
  const r = rnd();
  return r < 0.58 ? "gold" : r < 0.88 ? "warm" : "red";
}

export const LIGHTS: Light[] = [];
for (const { swag, bulbs } of LIGHT_STRINGS) {
  for (let k = 0; k < bulbs; k++) {
    const p = quad(swag, (k + 0.5) / bulbs);
    LIGHTS.push({
      x: f(p.x),
      y: f(p.y + 3),
      r: f(between(2.4, 3.4)),
      color: lightColor(),
      dur: f(between(2.2, 4.8)),
      delay: f(-between(0, 5)),
    });
  }
}

/** Tiny sparkle lights tucked into the foliage. */
export const FAIRY_DUST: Light[] = [];
for (let i = 0; i < 46; i++) {
  const ti = Math.floor(rnd() * TIER_SPECS.length);
  const t = TIER_SPECS[ti];
  const y = between(t.apex + 30, t.bottom - 12);
  const w = halfWidthAt(t, y) * 0.85;
  FAIRY_DUST.push({
    x: f(CX + between(-w, w)),
    y: f(y),
    r: f(between(1.1, 1.9)),
    color: rnd() < 0.7 ? "warm" : "gold",
    dur: f(between(1.6, 3.6)),
    delay: f(-between(0, 4)),
  });
}

/* ── Ornaments ─────────────────────────────────────────────────── */

export type OrnamentColor = "red" | "gold" | "champagne" | "pearl" | "berry";

export interface Ornament {
  hx: number;
  hy: number;
  x: number;
  y: number;
  r: number;
  color: OrnamentColor;
  dur: number;
  delay: number;
}

const ORN_COLORS: OrnamentColor[] = ["red", "gold", "champagne", "red", "pearl", "gold", "berry", "champagne"];
let ornIndex = 0;

export const ORNAMENTS: Ornament[] = [];
TIERS.forEach((tier, ti) => {
  // hang from a few bough tips (skip corners)
  const candidates = tier.tips.slice(1, -1);
  const step = ti < 2 ? 2 : 1;
  for (let k = ti % 2; k < candidates.length; k += step + (rnd() < 0.4 ? 1 : 0)) {
    const tip = candidates[k];
    const r = between(7, 9) + ti * 1.25;
    const string = between(8, 16);
    ORNAMENTS.push({
      hx: f(tip.x),
      hy: f(tip.y - 8),
      x: f(tip.x),
      y: f(tip.y - 8 + string + r),
      r: f(r),
      color: ORN_COLORS[ornIndex++ % ORN_COLORS.length],
      dur: f(between(4.5, 7.5)),
      delay: f(-between(0, 6)),
    });
  }
  // a couple nestled in the foliage
  const inner = ti === 0 ? 0 : ti < 3 ? 1 : 2;
  for (let k = 0; k < inner; k++) {
    const y = between(tier.apex + (tier.bottom - tier.apex) * 0.45, tier.bottom - 40);
    const w = halfWidthAt(tier, y) * 0.6;
    const x = CX + between(-w, w);
    const r = between(7, 9) + ti * 1.1;
    ORNAMENTS.push({
      hx: f(x),
      hy: f(y - r - 4),
      x: f(x),
      y: f(y),
      r: f(r),
      color: ORN_COLORS[ornIndex++ % ORN_COLORS.length],
      dur: f(between(5, 8)),
      delay: f(-between(0, 6)),
    });
  }
});

/* ── Star ──────────────────────────────────────────────────────── */

export const STAR = { x: CX, y: 80, outer: 36, inner: 14.5 };

export function starFacets() {
  const pts: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? STAR.outer : STAR.inner;
    pts.push({ x: STAR.x + Math.cos(a) * r, y: STAR.y + Math.sin(a) * r });
  }
  const outline = `M${pts.map((p) => `${f(p.x)} ${f(p.y)}`).join(" L")} Z`;
  const facets = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length];
    return { d: `M${STAR.x} ${STAR.y} L${f(p.x)} ${f(p.y)} L${f(q.x)} ${f(q.y)} Z`, light: i % 2 === 0 };
  });
  return { outline, facets };
}

export const STAR_RAYS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const len = i % 2 === 0 ? 120 : 78;
  const w = i % 2 === 0 ? 0.05 : 0.07;
  const p1 = { x: STAR.x + Math.cos(a - w) * 10, y: STAR.y + Math.sin(a - w) * 10 };
  const p2 = { x: STAR.x + Math.cos(a) * len, y: STAR.y + Math.sin(a) * len };
  const p3 = { x: STAR.x + Math.cos(a + w) * 10, y: STAR.y + Math.sin(a + w) * 10 };
  return `M${f(p1.x)} ${f(p1.y)} L${f(p2.x)} ${f(p2.y)} L${f(p3.x)} ${f(p3.y)} Z`;
});

/* ── Ground ────────────────────────────────────────────────────── */

function drift(baseY: number, amp: number, waves: number, phase: number) {
  let d = `M-40 ${SCENE_H + 10} L-40 ${baseY}`;
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const x = -40 + ((SCENE_W + 80) * i) / steps;
    const y = baseY + Math.sin((i / steps) * Math.PI * waves + phase) * amp + Math.sin(i * 1.7 + phase) * amp * 0.25;
    d += ` L${f(x)} ${f(y)}`;
  }
  return `${d} L${SCENE_W + 40} ${SCENE_H + 10} Z`;
}

export const GROUND_BACK = drift(768, 10, 3, 0.6);
export const GROUND_FRONT = drift(800, 14, 2.4, 2.1);

export const SNOW_SPARKLES = Array.from({ length: 22 }, () => ({
  x: f(between(40, 760)),
  y: f(between(800, 935)),
  s: f(between(2.5, 5.5)),
  dur: f(between(3, 7)),
  delay: f(-between(0, 7)),
}));

/* ── Gift slots under the tree (bottom-centre anchor + scale) ──── */

export const GIFT_SLOTS = [
  { x: 400, y: 874, s: 0.9 },
  { x: 258, y: 846, s: 0.74 },
  { x: 545, y: 850, s: 0.74 },
  { x: 328, y: 800, s: 0.6 },
  { x: 476, y: 803, s: 0.6 },
  { x: 160, y: 884, s: 0.78 },
  { x: 642, y: 888, s: 0.78 },
  { x: 205, y: 808, s: 0.58 },
  { x: 597, y: 811, s: 0.58 },
  { x: 298, y: 924, s: 0.85 },
  { x: 506, y: 928, s: 0.85 },
  { x: 106, y: 834, s: 0.63 },
  { x: 698, y: 838, s: 0.63 },
  { x: 72, y: 912, s: 0.74 },
  { x: 730, y: 915, s: 0.74 },
  { x: 402, y: 790, s: 0.54 },
];
