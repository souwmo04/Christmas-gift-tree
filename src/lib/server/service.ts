import "server-only";
import type { TreeDecor } from "@/lib/tree-decor";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { HOME_TREE_ID, HOME_TREE_NAME, MAX_GIFTS_PER_TREE } from "../config";
import type { Tree, TreeWithGifts } from "../types";
import { TREE_ID_RE } from "../validation";
import { getStore, type StoredTree } from "./store";

export async function loadTree(id: string): Promise<TreeWithGifts | null> {
  if (!TREE_ID_RE.test(id)) return null;
  const store = getStore();
  let tree = await store.getTree(id);
  if (!tree && id === HOME_TREE_ID) tree = await ensureHomeTree();
  if (!tree) return null;
  const gifts = await store.listGifts(id, MAX_GIFTS_PER_TREE);
  return { tree: publicTree(tree), gifts };
}

/** What browsers may see of a tree: never the owner key hash. */
export function publicTree({ ownerKeyHash: _hash, ...tree }: StoredTree): Tree {
  void _hash;
  return tree;
}

/* ── Owner keys ──────────────────────────────────────────────
   Every planted tree gets a key its creator can type to find the tree again
   and to open creator-only gifts. It looks like "<treeId>-xxxx-xxxx-xxxx":
   the tree id says which tree, the 12 random characters (~60 bits) prove
   ownership. Only a hash is stored. */

const hashKey = (key: string) => createHash("sha256").update(`gift-tree-owner:${key}`).digest("hex");

const KEY_RE = /^([a-z0-9][a-z0-9-]{2,39})-([a-z2-9]{4})-([a-z2-9]{4})-([a-z2-9]{4})$/;

export function newOwnerKey(treeId: string): string {
  const group = () => newTreeId(4);
  return `${treeId}-${group()}-${group()}-${group()}`;
}

/** Tidy a typed key (case, spaces) and read the tree id out of it. */
export function parseOwnerKey(raw: string): { key: string; treeId: string } | null {
  const key = raw.trim().toLowerCase().replace(/\s+/g, "");
  const m = KEY_RE.exec(key);
  return m ? { key, treeId: m[1] } : null;
}

/** Is this the tree's owner key? (constant-time compare of the hashes) */
export function keyMatches(tree: StoredTree, key: string | null | undefined): boolean {
  if (!key || !tree.ownerKeyHash || key.length > 100) return false;
  const a = Buffer.from(hashKey(key), "hex");
  const b = Buffer.from(tree.ownerKeyHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Does this request carry the tree's owner key? */
export function isOwner(tree: StoredTree, req: Request): boolean {
  return keyMatches(tree, req.headers.get("x-owner-key")?.trim());
}

/** The home page tree is created on first visit, with a welcome gift from the elves. */
async function ensureHomeTree() {
  const store = getStore();
  const created = await store.createTree({ id: HOME_TREE_ID, name: HOME_TREE_NAME });
  if (created) {
    await store.addGift(HOME_TREE_ID, {
      senderName: "The Little Elves",
      title: "The first gift",
      message:
        "We hung every light by hand and saved the warmest spot beneath the branches for you.\n\nLeave a few kind words for someone you love — they'll glow here until Christmas morning, and long after.",
      wrap: "crimson",
      ribbon: "gold",
      pattern: "stars",
      shape: "cube",
    });
    return created;
  }
  return store.getTree(HOME_TREE_ID);
}

const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789"; // no 0/o/1/l lookalikes

export function newTreeId(length = 10): string {
  const bytes = randomBytes(length);
  let id = "";
  for (let i = 0; i < length; i++) id += ALPHABET[bytes[i] % ALPHABET.length];
  return id;
}

export async function createTree(name: string, decor?: TreeDecor, privateGifts = false) {
  const store = getStore();
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = newTreeId();
    const ownerKey = newOwnerKey(id);
    const tree = await store.createTree({ id, name, decor, privateGifts, ownerKeyHash: hashKey(ownerKey) });
    if (tree) return { tree: publicTree(tree), ownerKey };
  }
  throw new Error("Could not allocate a tree id");
}

/* ── Request helpers ─────────────────────────────────────────── */

export function clientKey(req: Request): string {
  // Netlify sets x-nf-client-connection-ip itself (clients can't spoof it)
  const netlifyIp = req.headers.get("x-nf-client-connection-ip")?.trim();
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = netlifyIp || fwd || req.headers.get("x-real-ip") || "local";
  const salt =
    process.env.RATE_LIMIT_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "christmas-gift-tree-dev-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 40);
}

/** Reject cross-site form posts: the Origin (if sent) must match the Host. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export interface RateRule {
  bucket: string;
  windowSeconds: number;
  max: number;
}

/** Returns a retry hint (seconds) if any rule is exceeded, otherwise null. */
export async function checkRateLimits(key: string, rules: RateRule[]): Promise<number | null> {
  const store = getStore();
  for (const rule of rules) {
    const count = await store.hitRateLimit(rule.bucket, key, rule.windowSeconds);
    if (count >= rule.max) return rule.windowSeconds;
  }
  return null;
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}
