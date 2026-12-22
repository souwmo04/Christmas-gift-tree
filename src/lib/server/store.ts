import "server-only";
import type { GiftDetail, GiftSummary, Tree } from "../types";
import type { GiftInput } from "../validation";
import { createFileStore } from "./file-store";
import { createSupabaseStore } from "./supabase-store";

export type NewGift = Omit<GiftInput, "website" | "elapsedMs">;

export interface GiftStore {
  readonly kind: "supabase" | "file";
  getTree(id: string): Promise<Tree | null>;
  /** Inserts the tree; returns null if the id is already taken. */
  createTree(tree: { id: string; name: string }): Promise<Tree | null>;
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
      "Gift storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see README).",
    );
  }
}

let cached: GiftStore | null = null;

export function isStorageConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) || !process.env.VERCEL;
}

/**
 * Supabase when configured. Otherwise a local JSON file store, which is
 * handy for development and self-hosting but unavailable on Vercel
 * (its filesystem is read-only and not shared between instances).
 */
export function getStore(): GiftStore {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    cached = createSupabaseStore(url, key);
  } else if (!process.env.VERCEL) {
    cached = createFileStore();
  } else {
    throw new StorageNotConfiguredError();
  }
  return cached;
}
