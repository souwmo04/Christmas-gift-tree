export const HOME_TREE_ID = (process.env.NEXT_PUBLIC_HOME_TREE_ID || "little-magic").toLowerCase();
export const HOME_TREE_NAME = process.env.NEXT_PUBLIC_HOME_TREE_NAME || "The Little Magic Tree";
export const SIGNATURE = process.env.NEXT_PUBLIC_SIGNATURE || "souwmo04";

export const MAX_GIFTS_PER_TREE = 500;

export const LIMITS = {
  name: 40,
  title: 60,
  message: 500,
  treeOwner: 40,
} as const;

/** Absolute site URL for metadata / share images. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  // Netlify exposes the site's main URL as URL
  const netlify = process.env.URL;
  if (netlify && /^https?:\/\//.test(netlify) && (process.env.NETLIFY || process.env.GIFT_STORE_BUILD_TARGET === "netlify")) {
    return netlify.replace(/\/$/, "");
  }
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prod) return `https://${prod}`;
  const preview = process.env.VERCEL_URL;
  if (preview) return `https://${preview}`;
  return "http://localhost:3000";
}

export function possessive(name: string): string {
  return /s$/i.test(name) ? `${name}'` : `${name}'s`;
}
