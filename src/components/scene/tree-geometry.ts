/**
 * Procedural geometry for the tree scene (viewBox 800×960).
 * Everything is generated once, deterministically (seeded), so server and
 * client renders match exactly.
 */

export const SCENE_W = 800;
export const SCENE_H = 960;
export const CX = 400;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261225);
const rand = (min: number, max: number) => min + rng() * (max - min);
const f = (n: number) => n.toFixed(1);

/** Round every number in a structure so server and client render identical attributes
 * (Math.cos/sin can differ in the last bits between JavaScript engines). */
function q<T>(v: T): T {
  if (typeof v === "number") return (Math.round(v * 100) / 100) as T;
  if (Array.isArray(v)) return v.map(q) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, q(x)])) as T;
  return v;
}
const RAD = Math.PI / 180;

/* ── Tiers ─────────────────────────────────────────────────── */

export interface Tier {
  i: number;
  yTop: number;
  yBot: number;
  hw: number; // half width at the rim
  hwTop: number;
  ry: number; // rim ellipse radius (perspective)
  ryTop: number;
  path: string;
  rim: string; // scalloped front rim only (for highlights)
  pleats: string;
  pleatsLight: string;
}

const TIER_COUNT = 7;
const TOP_Y = 150;
const BOT_Y = 742;

function scallopArc(cx: number, cy: number, rx: number, ry: number, from: number, to: number, n: number, bump: number) {
  // walks the ellipse from angle `from` to `to` (degrees, 0 = right, 90 = front/bottom)
  let d = "";
  for (let k = 0; k < n; k++) {
    const a0 = (from + ((to - from) * k) / n) * RAD;
    const a1 = (from + ((to - from) * (k + 1)) / n) * RAD;
    const am = (a0 + a1) / 2;
    const fore = 0.35 + 0.65 * Math.max(0, Math.sin(am));
    const p1 = [cx + rx * Math.cos(a1), cy + ry * Math.sin(a1)];
    const b = bump * fore;
    const c = [cx + (rx + b * 0.5) * Math.cos(am), cy + (ry + b) * Math.sin(am) + b * 0.9];
    d += ` Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}`;
  }
  return d;
}

function buildTiers(): Tier[] {
  const tiers: Tier[] = [];
  for (let i = 0; i < TIER_COUNT; i++) {
    const t = i / (TIER_COUNT - 1);
    const yBot = 238 + (BOT_Y - 238) * Math.pow(t, 0.96);
    const hw = 74 + (288 - 74) * Math.pow(t, 0.92);
    const prevBot = i === 0 ? TOP_Y : 238 + (BOT_Y - 238) * Math.pow((i - 1) / (TIER_COUNT - 1), 0.96);
    const yTop = i === 0 ? TOP_Y : prevBot - 34;
    const hwTop = i === 0 ? 9 : hw * 0.44;
    const ry = hw * 0.17;
    const ryTop = hwTop * 0.17;
    const h = yBot - yTop;
    const n = Math.max(5, Math.round(hw / 19));
    const bump = 7 + hw * 0.022;

    const L = CX - hw;
    const R = CX + hw;
    let path = `M${f(CX - hwTop)} ${f(yTop)}`;
    path += ` C${f(CX - hwTop - (hw - hwTop) * 0.12)} ${f(yTop + h * 0.5)} ${f(L + hw * 0.02)} ${f(yBot - h * 0.28)} ${f(L)} ${f(yBot)}`;
    path += scallopArc(CX, yBot, hw, ry, 180, 0, n, bump);
    path += ` C${f(R - hw * 0.02)} ${f(yBot - h * 0.28)} ${f(CX + hwTop + (hw - hwTop) * 0.12)} ${f(yTop + h * 0.5)} ${f(CX + hwTop)} ${f(yTop)}`;
    path += ` A${f(hwTop)} ${f(Math.max(ryTop, 2))} 0 0 0 ${f(CX - hwTop)} ${f(yTop)} Z`;

    const rim = `M${f(L)} ${f(yBot)}` + scallopArc(CX, yBot, hw, ry, 180, 0, n, bump);

    // pleats: soft folds running from the top of the tier to each scallop valley
    let pleats = "";
    let pleatsLight = "";
    for (let k = 1; k < n; k++) {
      const a = (180 - (180 * k) / n) * RAD;
      const xb = CX + hw * Math.cos(a);
      const yb = yBot + ry * Math.sin(a);
      const xt = CX + hwTop * 0.9 * Math.cos(a);
      const yt = yTop + ryTop * Math.sin(a) + 6;
      const bow = (xb - xt) * 0.18;
      const seg = `M${f(xt)} ${f(yt)} Q${f((xt + xb) / 2 - bow * 0.2)} ${f((yt + yb) / 2)} ${f(xb)} ${f(yb)}`;
      pleats += seg;
      const off = 3.5 + hw * 0.012;
      pleatsLight += `M${f(xt - off * 0.4)} ${f(yt)} Q${f((xt + xb) / 2 - bow * 0.2 - off)} ${f((yt + yb) / 2)} ${f(xb - off)} ${f(yb - 1)}`;
    }

    tiers.push({ i, yTop, yBot, hw, hwTop, ry, ryTop, path, rim, pleats, pleatsLight });
  }
  return tiers;
}

export const TIERS = q(buildTiers());

/* ── String lights ─────────────────────────────────────────── */

export interface Bulb {
  x: number;
  y: number;
  r: number;
  rot: number;
  /** index into the chosen lights palette (6 colours) */
  ci: number;
  dur: number;
  delay: number;
}

export interface Garland {
  wire: string;
  bulbs: Bulb[];
}

function buildGarlands(): Garland[] {
  const out: Garland[] = [];
  let colorIdx = 0;
  for (let i = 1; i < TIER_COUNT; i++) {
    const tier = TIERS[i];
    const above = TIERS[i - 1];
    const visTop = above.yBot + above.ry * 0.6;
    const yMid = visTop + (tier.yBot - visTop) * 0.5;
    const frac = (yMid - tier.yTop) / (tier.yBot - tier.yTop);
    const hw = tier.hwTop + (tier.hw - tier.hwTop) * Math.pow(frac, 0.8) - 4;
    const ry = hw * 0.17;
    const tilt = (i % 2 === 0 ? 1 : -1) * (tier.yBot - visTop) * 0.16;
    const pt = (deg: number) => {
      const a = deg * RAD;
      return [CX + hw * Math.cos(a), yMid + ry * Math.sin(a) + tilt * Math.cos(a)] as const;
    };
    let wire = "";
    for (let d = 180; d >= 0; d -= 6) {
      const [x, y] = pt(d);
      wire += `${d === 180 ? "M" : "L"}${f(x)} ${f(y)}`;
    }
    const bulbs: Bulb[] = [];
    const step = Math.max(9, 150 / (hw / 9));
    for (let d = 180 - step / 2; d > 0; d -= step) {
      const [x, y] = pt(d);
      const fore = 0.55 + 0.45 * Math.sin(d * RAD);
      bulbs.push({
        x,
        y: y + 3.5 * fore,
        r: 4.2 * fore,
        rot: (90 - d) * 0.35 + rand(-12, 12),
        ci: colorIdx++ % 6,
        dur: rand(2.2, 4.6),
        delay: -rand(0, 4),
      });
    }
    out.push({ wire, bulbs });
  }
  return out;
}

export const GARLANDS = q(buildGarlands());

/* ── Baubles ───────────────────────────────────────────────── */

/** order the 5 ornament colours are hung in */
const BAUBLE_ORDER = [0, 1, 2, 3, 4, 0, 1];

export interface Bauble {
  tier: number;
  hx: number; // hang point
  hy: number;
  len: number;
  r: number;
  /** index into the chosen ornament palette (5 colours) */
  ci: number;
  dur: number;
  delay: number;
}

function buildBaubles(): Bauble[] {
  const out: Bauble[] = [];
  let c = 0;
  for (let i = 0; i < TIER_COUNT; i++) {
    const tier = TIERS[i];
    const count = i === 0 ? 1 : Math.min(5, 1 + Math.round(tier.hw / 62));
    const used: number[] = [];
    for (let k = 0; k < count; k++) {
      let deg = 0;
      for (let tries = 0; tries < 20; tries++) {
        deg = rand(22, 158);
        if (used.every((u) => Math.abs(u - deg) > 22)) break;
      }
      used.push(deg);
      const a = deg * RAD;
      const fore = 0.6 + 0.4 * Math.sin(a);
      out.push({
        tier: i,
        hx: CX + tier.hw * 0.97 * Math.cos(a),
        hy: tier.yBot + tier.ry * Math.sin(a) + 2,
        len: rand(7, 16),
        r: (i === 0 ? 9 : rand(11, 15.5)) * fore,
        ci: BAUBLE_ORDER[c++ % BAUBLE_ORDER.length],
        dur: rand(4.5, 7.5),
        delay: -rand(0, 6),
      });
    }
  }
  return out;
}

export const BAUBLES = q(buildBaubles());

/* ── Star ──────────────────────────────────────────────────── */

export const STAR = { x: CX, y: 112, r: 44, inner: 19 };

/** Five-point star split into light/dark facets. */
export function starFacets() {
  const facets: { d: string; light: boolean }[] = [];
  let outline = "";
  for (let k = 0; k < 10; k++) {
    const a = (-90 + k * 36) * RAD;
    const r = k % 2 === 0 ? STAR.r : STAR.inner;
    const x = STAR.x + r * Math.cos(a);
    const y = STAR.y + r * Math.sin(a);
    outline += `${k === 0 ? "M" : "L"}${f(x)} ${f(y)}`;
  }
  outline += "Z";
  for (let k = 0; k < 10; k++) {
    const a0 = (-90 + k * 36) * RAD;
    const a1 = (-90 + (k + 1) * 36) * RAD;
    const r0 = k % 2 === 0 ? STAR.r : STAR.inner;
    const r1 = (k + 1) % 2 === 0 ? STAR.r : STAR.inner;
    facets.push({
      d: `M${f(STAR.x)} ${f(STAR.y)} L${f(STAR.x + r0 * Math.cos(a0))} ${f(STAR.y + r0 * Math.sin(a0))} L${f(STAR.x + r1 * Math.cos(a1))} ${f(STAR.y + r1 * Math.sin(a1))}Z`,
      light: k % 2 === 0,
    });
  }
  return { outline, facets };
}

/* ── Skirt ─────────────────────────────────────────────────── */

export const SKIRT = { cx: CX, cy: 802, rx: 330, ry: 84 };

function buildSkirt() {
  const { cx, cy, rx, ry } = SKIRT;
  const n = 26;
  let d = `M${f(cx + rx)} ${f(cy)}`;
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2;
    const a1 = ((k + 1) / n) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const p1 = [cx + rx * Math.cos(a1), cy + ry * Math.sin(a1)];
    const c = [cx + (rx + 16) * Math.cos(am), cy + (ry + 9) * Math.sin(am)];
    d += ` Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}`;
  }
  const poms = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    return { x: cx + (rx + 2) * Math.cos(a), y: cy + (ry + 2) * Math.sin(a), r: 6.5 + 1.8 * Math.max(0, Math.sin(a)), back: Math.sin(a) < 0 };
  });
  return { path: d, poms };
}

export const SKIRT_SHAPE = q(buildSkirt());

/* ── Sparkles around the tree ──────────────────────────────── */

export const SPARKLES = q(Array.from({ length: 14 }, () => {
  const y = rand(150, 720);
  const spread = 60 + ((y - 150) / 570) * 300;
  const side = rng() > 0.5 ? 1 : -1;
  return {
    x: CX + side * rand(spread * 0.75, spread + 40),
    y,
    s: rand(4, 8),
    dur: rand(3.5, 7),
    delay: -rand(0, 7),
  };
}));

/* ── Snow ──────────────────────────────────────────────────── */

/** A band of snow resting along each tier's scalloped rim, with soft lumps on top. */
function buildSnowCaps() {
  return TIERS.map((t) => {
    const n = Math.max(5, Math.round(t.hw / 19));
    const bump = 7 + t.hw * 0.022;
    // outer edge: exactly the rim
    let d = `M${f(CX - t.hw)} ${f(t.yBot)}` + scallopArc(CX, t.yBot, t.hw, t.ry, 180, 0, n, bump);
    // inner edge: back along a slightly smaller, higher ellipse, lumpy
    const m = n * 3;
    for (let k = 0; k <= m; k++) {
      const deg = (k / m) * 180;
      const a = deg * RAD;
      const fore = Math.max(0, Math.sin(a));
      const thick = (4 + t.hw * 0.035) * (0.45 + 0.75 * fore) + rand(-1.2, 1.6);
      const x = CX + (t.hw - 3) * Math.cos(a);
      const y = t.yBot + t.ry * Math.sin(a) - thick;
      if (k === 0) d += ` L${f(x)} ${f(y)}`;
      else {
        const pa = ((k - 0.5) / m) * Math.PI;
        const cx2 = CX + (t.hw - 3) * Math.cos(pa);
        const cy2 = t.yBot + t.ry * Math.sin(pa) - thick - rand(2, 4.5);
        d += ` Q${f(cx2)} ${f(cy2)} ${f(x)} ${f(y)}`;
      }
    }
    d += " Z";
    // a few drips hanging off the front of the rim
    const drips: { x: number; y: number; r: number }[] = [];
    for (let k = 0; k < Math.round(n * 0.6); k++) {
      const a = rand(30, 150) * RAD;
      drips.push({ x: CX + t.hw * Math.cos(a), y: t.yBot + t.ry * Math.sin(a) + rand(4, 8), r: rand(2.2, 3.6) });
    }
    return { i: t.i, d, drips };
  });
}

export const SNOW_CAPS = q(buildSnowCaps());

/** Frost speckles scattered over the boughs (clipped to each tier when drawn). */
export const FLOCK = q(
  TIERS.flatMap((t) =>
    Array.from({ length: Math.round(6 + t.hw / 14) }, () => {
      const fy = rand(0.25, 0.95);
      const y = t.yTop + (t.yBot - t.yTop) * fy;
      const w = (t.hwTop + (t.hw - t.hwTop) * Math.pow(fy, 0.8)) * 0.92;
      return { tier: t.i, x: CX + rand(-w, w), y, r: rand(1, 2.6), o: rand(0.45, 0.9) };
    }),
  ),
);

/** A snowy floor under the tree skirt: a soft drift with a lumpy edge and a few mounds. */
function buildSnowGround() {
  const cx = CX;
  const cy = 838;
  const rx = 396;
  const ry = 112;
  const n = 30;
  let d = "";
  for (let k = 0; k <= n; k++) {
    const a = (k / n) * Math.PI * 2;
    const wob = rand(-5, 6);
    const x = cx + (rx + wob) * Math.cos(a);
    const y = cy + (ry + wob * 0.4) * Math.sin(a);
    if (k === 0) d = `M${f(x)} ${f(y)}`;
    else {
      const am = ((k - 0.5) / n) * Math.PI * 2;
      d += ` Q${f(cx + (rx + 14) * Math.cos(am))} ${f(cy + (ry + 7) * Math.sin(am))} ${f(x)} ${f(y)}`;
    }
  }
  d += " Z";
  const mounds = [
    { x: 92, y: 846, rx: 64, ry: 20 },
    { x: 708, y: 850, rx: 70, ry: 22 },
    { x: 400, y: 930, rx: 120, ry: 18 },
    { x: 214, y: 925, rx: 70, ry: 14 },
    { x: 590, y: 927, rx: 76, ry: 15 },
  ];
  return { cx, cy, rx, ry, path: d, mounds };
}

export const SNOW_GROUND = q(buildSnowGround());

/* ── Gold bead swags ───────────────────────────────────────── */

/** Little gold beads draped in swags across the front of alternate tiers. */
function buildBeads() {
  const out: { x: number; y: number; r: number }[][] = [];
  for (const i of [2, 4, 6]) {
    const t = TIERS[i];
    const above = TIERS[i - 1];
    const y0 = above.yBot + above.ry + (t.yBot - above.yBot) * 0.62;
    const hw = (t.hwTop + (t.hw - t.hwTop) * 0.82) * 0.94;
    const swags = 3;
    const beads: { x: number; y: number; r: number }[] = [];
    for (let s2 = 0; s2 < swags; s2++) {
      const a0 = 160 - (s2 * 140) / swags;
      const a1 = 160 - ((s2 + 1) * 140) / swags;
      const steps = 14;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const a = (a0 + (a1 - a0) * u) * RAD;
        const sag = Math.sin(u * Math.PI) * (10 + t.hw * 0.05);
        const fore = 0.6 + 0.4 * Math.sin(a);
        beads.push({ x: CX + hw * Math.cos(a), y: y0 + t.ry * 0.9 * Math.sin(a) + sag, r: 2.1 * fore });
      }
    }
    out.push(beads);
  }
  return out;
}

export const BEADS = q(buildBeads());

/* ── Gift slots (bottom-centre of each gift) ───────────────── */

export const GIFT_SLOTS: { x: number; y: number; s: number }[] = [
  { x: 400, y: 884, s: 1.03 },
  { x: 252, y: 862, s: 0.95 },
  { x: 552, y: 864, s: 0.95 },
  { x: 128, y: 826, s: 0.84 },
  { x: 676, y: 828, s: 0.84 },
  { x: 318, y: 818, s: 0.79 },
  { x: 486, y: 820, s: 0.79 },
  { x: 182, y: 900, s: 0.92 },
  { x: 622, y: 902, s: 0.92 },
  { x: 70, y: 878, s: 0.77 },
  { x: 734, y: 880, s: 0.77 },
  { x: 214, y: 792, s: 0.68 },
  { x: 590, y: 794, s: 0.68 },
  { x: 400, y: 800, s: 0.66 },
  { x: 108, y: 778, s: 0.64 },
  { x: 694, y: 780, s: 0.64 },
];
