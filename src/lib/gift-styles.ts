/**
 * Gift appearance options — shared by the client (pickers, rendering)
 * and the server (validation). Keep in sync with supabase/schema.sql.
 */

export const WRAPS = {
  crimson: { label: "Crimson", base: "#b5182b", ink: "#f6d9a0" },
  emerald: { label: "Emerald", base: "#0f6e4c", ink: "#f2d58e" },
  champagne: { label: "Champagne", base: "#d8b979", ink: "#fff6df" },
  midnight: { label: "Midnight", base: "#1d2f63", ink: "#e9cf8e" },
  snow: { label: "Snow", base: "#ece6d8", ink: "#c9a45a" },
  burgundy: { label: "Burgundy", base: "#6c1427", ink: "#e7c27a" },
  frost: { label: "Frost", base: "#8fb4d4", ink: "#ffffff" },
  plum: { label: "Plum", base: "#5b2a5e", ink: "#f0cf8f" },
  kraft: { label: "Kraft", base: "#b98a5c", ink: "#f8eedc" },
  sage: { label: "Sage", base: "#8fa58a", ink: "#fbf6ea" },
  blush: { label: "Blush", base: "#e8b4ad", ink: "#b3322b" },
} as const;

export const RIBBONS = {
  gold: { label: "Gold", base: "#e4b95b" },
  silver: { label: "Silver", base: "#d9dde3" },
  ruby: { label: "Ruby", base: "#c3192f" },
  pine: { label: "Pine", base: "#17734f" },
  ivory: { label: "Ivory", base: "#f6efdf" },
  rose: { label: "Rose gold", base: "#e0a08a" },
  twine: { label: "Twine", base: "#cdb48c" },
  ink: { label: "Ink", base: "#232a26" },
} as const;

export const PATTERNS = {
  plain: { label: "Plain" },
  stripes: { label: "Stripes" },
  dots: { label: "Dots" },
  stars: { label: "Stars" },
  plaid: { label: "Plaid" },
  gingham: { label: "Gingham" },
  zigzag: { label: "Zigzag" },
  snowflakes: { label: "Snowflakes" },
  hearts: { label: "Hearts" },
  confetti: { label: "Confetti" },
} as const;

export const SHAPES = {
  cube: { label: "Classic" },
  tall: { label: "Tall" },
  wide: { label: "Wide" },
  round: { label: "Hatbox" },
} as const;

export type WrapKey = keyof typeof WRAPS;
export type RibbonKey = keyof typeof RIBBONS;
export type PatternKey = keyof typeof PATTERNS;
export type ShapeKey = keyof typeof SHAPES;

export const WRAP_KEYS = Object.keys(WRAPS) as [WrapKey, ...WrapKey[]];
export const RIBBON_KEYS = Object.keys(RIBBONS) as [RibbonKey, ...RibbonKey[]];
export const PATTERN_KEYS = Object.keys(PATTERNS) as [PatternKey, ...PatternKey[]];
export const SHAPE_KEYS = Object.keys(SHAPES) as [ShapeKey, ...ShapeKey[]];

export interface GiftLook {
  wrap: WrapKey;
  ribbon: RibbonKey;
  pattern: PatternKey;
  shape: ShapeKey;
}

/** A pleasant random look, used to pre-fill the "leave a gift" form. */
export function randomLook(): GiftLook {
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)];
  const wrap = pick(WRAP_KEYS);
  // avoid ribbons that disappear into the wrap colour
  const clash: Partial<Record<WrapKey, RibbonKey[]>> = {
    crimson: ["ruby"],
    emerald: ["pine"],
    champagne: ["gold", "ivory"],
    snow: ["ivory", "silver"],
    burgundy: ["ruby"],
    frost: ["silver"],
    kraft: ["twine", "rose"],
    sage: ["pine"],
    blush: ["rose"],
  };
  const ribbons = RIBBON_KEYS.filter((r) => !(clash[wrap] ?? []).includes(r));
  return {
    wrap,
    ribbon: pick(ribbons),
    pattern: pick(PATTERN_KEYS),
    shape: pick(SHAPE_KEYS),
  };
}

/** Lighten (amt > 0) or darken (amt < 0) a hex colour. */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amt >= 0) {
    r = Math.round(r + (255 - r) * amt);
    g = Math.round(g + (255 - g) * amt);
    b = Math.round(b + (255 - b) * amt);
  } else {
    r = Math.round(r * (1 + amt));
    g = Math.round(g * (1 + amt));
    b = Math.round(b * (1 + amt));
  }
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
