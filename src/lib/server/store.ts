import "server-only";
import type { TreeDecor } from "@/lib/tree-decor";
import type { GiftDetail, GiftSummary, Tree } from "../types";
import type { GiftInput } from "../validation";
import { createFileStore } from "./file-store";
import { createNetlifyBlobsStore } from "./netlify-blobs-store";
import { createSupabaseStore } from "./supabase-store";

export type NewGift = Omit<GiftInput, "website" | "elapsedMs">;

/** A tree as stored: the public fields plus the hash of the creator's owner key (never sent to browsers). */
export type StoredTree = Tree & { ownerKeyHash?: string };

export interface NewTree {
  id: string;
  name: string;
  decor?: TreeDecor;
  privateGifts?: boolean;
  ownerKeyHash?: string;
}

export interface GiftStore {
  readonly kind: "supabase" | "netlify-blobs" | "file";
  getTree(id: string): Promise<StoredTree | null>;
  /** Inserts the tree; returns null if the id is already taken. */
  createTree(tree: NewTree): Promise<StoredTree | null>;
  listGifts(treeId: string, limit: number): Promise<GiftSummary[]>;
  countGifts(treeId: string): Promise<number>;
  getGift(treeId: string, giftId: string): Promise<GiftDetail | null>;
  addGift(treeId: string, gift: NewGift): Promise<GiftSummary>;
  hasDuplicate(treeId: string, senderName: string, message: string): Promise<boolean>;
  /** Count events for this key in the window, then record a new one. */
  hitRateLimit(bucket: string, keyHash: string, windowSeconds: number): Promise<number>;
}

export class StorageNotConfiguredError extends Error {
  constructor() {
    super(
      "Gift storage is not configured. Deploy on Netlify (Netlify Blobs is used automatically) or set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see README).",
    );
  }
}

let cached: GiftStore | null = null;

/** True when running on Netlify (detected at build time, or via the runtime Blobs context). */
function onNetlify(): boolean {
  return (
    process.env.GIFT_STORE === "netlify-blobs" ||
    process.env.GIFT_STORE_BUILD_TARGET === "netlify" ||
    Boolean(process.env.NETLIFY_BLOBS_CONTEXT)
  );
}

/**
 * Picks the storage backend:
 *  1. Supabase, when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set
 *  2. Netlify Blobs, when running on Netlify (zero configuration)
 *  3. a local JSON file, for development and self-hosting
 * On Vercel without Supabase there is no writable shared storage, so it refuses.
 */
export function getStore(): GiftStore {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    cached = createSupabaseStore(url, key);
  } else if (onNetlify()) {
    cached = createNetlifyBlobsStore();
  } else if (!process.env.VERCEL && process.env.GIFT_STORE !== "none") {
    cached = createFileStore();
  } else {
    throw new StorageNotConfiguredError();
  }
  return cached;
}
