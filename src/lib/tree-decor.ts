import { z } from "zod";

/**
 * How a tree is decorated. Chosen when someone plants a tree, stored with it,
 * and used to colour the (shared, procedural) tree drawing.
 */

type Shades = readonly [light: string, base: string, dark: string];

export const TREE_COLORS = {
  evergreen: { label: "Evergreen", body: ["#2f7c59", "#246c4d", "#1a553d", "#0f3828"], sheen: "#c8f0d6", pleatLight: "#9fd8b5", rim: "#7cc39b", deep: "#061d12" },
  spruce: { label: "Blue spruce", body: ["#4d8a8a", "#3a7473", "#2a5b5c", "#173b3d"], sheen: "#d2f1ee", pleatLight: "#b7e0dc", rim: "#a2d3cd", deep: "#05201f" },
  pine: { label: "Deep pine", body: ["#2a5a44", "#1e4836", "#15382a", "#0a2219"], sheen: "#b5e3c6", pleatLight: "#86c19f", rim: "#69a886", deep: "#020d07" },
  frosted: { label: "Frosted", body: ["#a7c9b8", "#86b19f", "#65927f", "#40695a"], sheen: "#ffffff", pleatLight: "#f3fff9", rim: "#ffffff", deep: "#1d3a30" },
} as const;

export const LIGHTS = {
  rainbow: { label: "Rainbow", colors: ["#e8463c", "#f4b640", "#3f8fd6", "#ef7fa6", "#fff1cf", "#45b37b"] },
  warm: { label: "Warm white", colors: ["#fff1cf", "#ffd98a", "#ffe7b0", "#ffc96b", "#fff6e0", "#ffdca0"] },
  gold: { label: "Gold", colors: ["#f4b640", "#ffcf5a", "#e8a33a", "#ffe08a", "#f7c04e", "#ffd36e"] },
  icy: { label: "Icy blue", colors: ["#a9d8ff", "#e6f5ff", "#7fc0f2", "#ffffff", "#9fd0ff", "#d2ecff"] },
  candy: { label: "Candy cane", colors: ["#e8463c", "#fff6ec", "#ef7fa6", "#fff6ec", "#e8463c", "#ffd0dc"] },
} as const;

export const ORNAMENTS: Record<string, { label: string; colors: readonly Shades[] }> = {
  classic: {
    label: "Classic",
    colors: [
      ["#ff9d8c", "#d23f35", "#7a1513"],
      ["#fff1bd", "#e0a945", "#8a5812"],
      ["#ffffff", "#efe7d8", "#a3967f"],
      ["#9ab6ee", "#2d4b88", "#121f42"],
      ["#fff2ef", "#e9a3a1", "#9c5557"],
    ],
  },
  gilded: {
    label: "Gilded",
    colors: [
      ["#fff4c9", "#e3b04c", "#8a5c14"],
      ["#fffaf0", "#eadbbf", "#a08a63"],
      ["#ffe0b8", "#c98a45", "#6e4517"],
      ["#ffffff", "#f3ead9", "#b2a17e"],
      ["#fff0c2", "#f0c968", "#9a6e1c"],
    ],
  },
  frost: {
    label: "Frost",
    colors: [
      ["#ffffff", "#c9d3dc", "#7d8a96"],
      ["#f2fbff", "#a9d4ef", "#4f7fa2"],
      ["#ffffff", "#f1f5f8", "#a9b7c2"],
      ["#e9f4ff", "#7fa9d6", "#2f5478"],
      ["#ffffff", "#dfe8ef", "#8e9ead"],
    ],
  },
  berry: {
    label: "Berry",
    colors: [
      ["#ff9d8c", "#d23f35", "#7a1513"],
      ["#f6a0a8", "#8e1f33", "#470a17"],
      ["#fff2ef", "#e9a3a1", "#9c5557"],
      ["#fff1bd", "#e0a945", "#8a5812"],
      ["#ffd0d6", "#c2485e", "#6a1b2b"],
    ],
  },
  jewel: {
    label: "Jewel",
    colors: [
      ["#9ff0c6", "#1f8a5b", "#0b3d27"],
      ["#a9c3ff", "#2f4fb3", "#13235a"],
      ["#e3b8ff", "#7d3bb0", "#3a1557"],
      ["#ffa3b0", "#c22446", "#5e0d20"],
      ["#fff1bd", "#e0a945", "#8a5812"],
    ],
  },
};

export const STARS = {
  gold: { label: "Gold", light: ["#fff4c6", "#e7b54e"], dark: ["#d79c32", "#9a6514"], edge: "#b77d22", glow: "255,217,138" },
  silver: { label: "Silver", light: ["#ffffff", "#c9d1d8"], dark: ["#a7b2bc", "#66717c"], edge: "#8a95a0", glow: "225,236,255" },
  rose: { label: "Rose gold", light: ["#ffe6dc", "#e6a28c"], dark: ["#c9806b", "#8e4c3c"], edge: "#a8604f", glow: "255,200,185" },
} as const;

export const SKIRTS = {
  velvet: { label: "Red velvet", colors: ["#c23a35", "#9c2329", "#5e1219"], under: "#4a0f14", sheen: "#ffd7cc", stitch: "#f0cf86", hole: "#3a0b10" },
  forest: { label: "Forest", colors: ["#3f7a5a", "#2a5b42", "#16352a"], under: "#0f2a1f", sheen: "#d6f3e2", stitch: "#f0cf86", hole: "#0c241a" },
  ivory: { label: "Ivory knit", colors: ["#fbf6ec", "#ebe0cc", "#c4b292"], under: "#9e8c6c", sheen: "#ffffff", stitch: "#c23a35", hole: "#8d7b5b" },
  navy: { label: "Midnight", colors: ["#3a5590", "#24396b", "#121f42"], under: "#0c1530", sheen: "#d5e1ff", stitch: "#e8c46e", hole: "#0b1430" },
} as const;

export type TreeColorKey = keyof typeof TREE_COLORS;
export type LightsKey = keyof typeof LIGHTS;
export type OrnamentsKey = "classic" | "gilded" | "frost" | "berry" | "jewel";
export type StarKey = keyof typeof STARS;
export type SkirtKey = keyof typeof SKIRTS;

export interface TreeDecor {
  tree: TreeColorKey;
  lights: LightsKey;
  ornaments: OrnamentsKey;
  star: StarKey;
  skirt: SkirtKey;
  snow: boolean;
}

export const DEFAULT_DECOR: TreeDecor = {
  tree: "evergreen",
  lights: "rainbow",
  ornaments: "classic",
  star: "gold",
  skirt: "velvet",
  snow: true,
};

const keys = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

export const decorSchema = z.object({
  tree: z.enum(keys(TREE_COLORS)),
  lights: z.enum(keys(LIGHTS)),
  ornaments: z.enum(["classic", "gilded", "frost", "berry", "jewel"]),
  star: z.enum(keys(STARS)),
  skirt: z.enum(keys(SKIRTS)),
  snow: z.boolean(),
});

/** Fill in anything missing (older trees, partial data) with the defaults. */
export function resolveDecor(d: unknown): TreeDecor {
  const parsed = decorSchema.partial().safeParse(d ?? {});
  return { ...DEFAULT_DECOR, ...(parsed.success ? parsed.data : {}) };
}

/** A short key for ids, so two trees on one page never share gradient ids. */
export const decorKey = (d: TreeDecor) => `${d.tree}-${d.lights}-${d.ornaments}-${d.star}-${d.skirt}-${d.snow ? 1 : 0}`;
