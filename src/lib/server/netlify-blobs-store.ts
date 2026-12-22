import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { getStore as getBlobStore } from "@netlify/blobs";
import type { GiftDetail, GiftSummary } from "../types";
import type { GiftStore, NewGift, StoredTree } from "./store";

/**
 * Netlify Blobs storage — built into every Netlify site, no database needed.
 *
 * Layout (one store, strong consistency):
 *   trees/<treeId>            → Tree
 *   gifts/<treeId>/<giftId>   → GiftDetail (sender + message, read only when opened)
 *   index/<treeId>            → { gifts: IndexEntry[] } summaries, in creation order
 *   rate/<bucket>/<keyHash>   → { t: number[] } recent event timestamps
 *
 * The per-tree index is updated with compare-and-swap (ETag `onlyIfMatch`),
 * so concurrent visitors can never overwrite each other's gifts.
 */

interface IndexEntry extends GiftSummary {
  /** hash of sender + message, for duplicate detection */
  dup: string;
}

interface TreeIndex {
  gifts: IndexEntry[];
}

const STORE_NAME = "christmas-gift-tree";
const MAX_CAS_ATTEMPTS = 10;

const dupHash = (sender: string, message: string) =>
  createHash("sha256").update(`${sender}\u0000${message}`).digest("hex").slice(0, 32);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const strip = ({ dup: _dup, ...summary }: IndexEntry): GiftSummary => {
  void _dup;
  return summary;
};

type Fetch = typeof fetch;
const rawFetch = (): Fetch =>
  (globalThis.fetch as Fetch & { _nextOriginalFetch?: Fetch })._nextOriginalFetch ?? globalThis.fetch;

async function bufferedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const res = await rawFetch()(input, init);
  const empty = res.status === 204 || res.status === 304 || res.status === 404 || res.status === 412;
  const body = empty ? null : await res.arrayBuffer();
  if (empty) await res.arrayBuffer().catch(() => undefined);
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

export function createNetlifyBlobsStore(): GiftStore {
  // A fresh handle for every operation. On Netlify the access token comes with
  // each request and expires shortly after; a handle kept from an earlier
  // request fails with "Token expired". Creating one is cheap (no network).
  const blobs = () =>
    getBlobStore({
      name: STORE_NAME,
      consistency: "strong",
      // Requests go through our own wrapper: it keeps fetch bound (the library
      // calls it detached), skips Next.js's patched fetch, and hands back a fully
      // buffered Response — inside the Next.js server, cancelling an unread
      // response stream (which the library does on 404s) can hang forever.
      fetch: bufferedFetch,
    });

  async function readIndex(treeId: string) {
    const res = await blobs().getWithMetadata(`index/${treeId}`, { type: "json" });
    return { index: (res?.data as TreeIndex | undefined) ?? { gifts: [] }, etag: res?.etag ?? null };
  }

  /** Read-modify-write a JSON blob with optimistic concurrency. */
  async function update<T>(key: string, empty: T, change: (current: T) => T): Promise<T> {
    for (let attempt = 0; attempt < MAX_CAS_ATTEMPTS; attempt++) {
      const res = await blobs().getWithMetadata(key, { type: "json" });
      const current = (res?.data as T | undefined) ?? empty;
      const next = change(current);
      const result = res?.etag
        ? await blobs().setJSON(key, next, { onlyIfMatch: res.etag })
        : await blobs().setJSON(key, next, { onlyIfNew: true });
      if (result.modified) return next;
      await sleep(15 + Math.random() * 40 * (attempt + 1));
    }
    throw new Error(`Too much contention updating ${key}`);
  }

  return {
    kind: "netlify-blobs",

    async getTree(id) {
      return ((await blobs().get(`trees/${id}`, { type: "json" })) as StoredTree | null) ?? null;
    },

    async createTree({ id, name, decor, privateGifts, ownerKeyHash }) {
      const tree: StoredTree = {
          id,
          name,
          createdAt: new Date().toISOString(),
          ...(decor ? { decor } : {}),
          ...(ownerKeyHash ? { ownerKeyHash } : {}),
          ...(privateGifts ? { privateGifts: true } : {}),
        };
      const { modified } = await blobs().setJSON(`trees/${id}`, tree, { onlyIfNew: true });
      return modified ? tree : null;
    },

    async listGifts(treeId, limit) {
      const { index } = await readIndex(treeId);
      return index.gifts.slice(0, limit).map(strip);
    },

    async countGifts(treeId) {
      return (await readIndex(treeId)).index.gifts.length;
    },

    async getGift(treeId, giftId) {
      return ((await blobs().get(`gifts/${treeId}/${giftId}`, { type: "json" })) as GiftDetail | null) ?? null;
    },

    async addGift(treeId, gift: NewGift) {
      const detail: GiftDetail = {
        id: randomUUID(),
        senderName: gift.senderName,
        title: gift.title || null,
        message: gift.message,
        wrap: gift.wrap,
        ribbon: gift.ribbon,
        pattern: gift.pattern,
        shape: gift.shape,
        createdAt: new Date().toISOString(),
      };
      await blobs().setJSON(`gifts/${treeId}/${detail.id}`, detail);
      const { senderName: _s, message: _m, ...summary } = detail;
      void _s;
      void _m;
      await update<TreeIndex>(`index/${treeId}`, { gifts: [] }, (idx) => ({
        gifts: [...idx.gifts, { ...summary, dup: dupHash(gift.senderName, gift.message) }],
      }));
      return summary;
    },

    async hasDuplicate(treeId, senderName, message) {
      const dup = dupHash(senderName, message);
      return (await readIndex(treeId)).index.gifts.some((g) => g.dup === dup);
    },

    async hitRateLimit(bucket, keyHash, windowSeconds) {
      const now = Date.now();
      let count = 0;
      await update<{ t: number[] }>(`rate/${bucket.replace(/[^a-z0-9-]/gi, "_")}/${keyHash}`, { t: [] }, (cur) => {
        const recent = cur.t.filter((ts) => now - ts < Math.max(windowSeconds, 86_400) * 1000);
        count = recent.filter((ts) => now - ts < windowSeconds * 1000).length;
        return { t: [...recent.slice(-200), now] };
      });
      return count;
    },
  };
}
