import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { GiftDetail, GiftSummary, Tree } from "../types";
import type { GiftStore, StoredTree } from "./store";

interface StoredGift extends GiftDetail {
  treeId: string;
}

interface Data {
  trees: Record<string, Tree>;
  gifts: StoredGift[];
  rateEvents: { bucket: string; keyHash: string; at: number }[];
}

/**
 * A tiny JSON-file store for local development (used when Supabase is
 * not configured). Writes are serialised through a promise queue.
 */
export function createFileStore(): GiftStore {
  const dir = path.join(process.cwd(), ".data");
  const file = path.join(dir, "store.json");
  let queue: Promise<unknown> = Promise.resolve();

  async function read(): Promise<Data> {
    try {
      return JSON.parse(await fs.readFile(file, "utf8")) as Data;
    } catch {
      return { trees: {}, gifts: [], rateEvents: [] };
    }
  }

  async function write(data: Data) {
    await fs.mkdir(dir, { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmp, file);
  }

  function mutate<T>(fn: (data: Data) => T | Promise<T>): Promise<T> {
    const run = queue.then(async () => {
      const data = await read();
      const result = await fn(data);
      await write(data);
      return result;
    });
    queue = run.catch(() => undefined);
    return run;
  }

  const summary = (g: StoredGift): GiftSummary => ({
    id: g.id,
    title: g.title,
    wrap: g.wrap,
    ribbon: g.ribbon,
    pattern: g.pattern,
    shape: g.shape,
    createdAt: g.createdAt,
  });

  return {
    kind: "file",

    async getTree(id) {
      return (await read()).trees[id] ?? null;
    },

    createTree({ id, name, decor, privateGifts, ownerKeyHash }) {
      return mutate((data) => {
        if (data.trees[id]) return null;
        const tree: StoredTree = {
          id,
          name,
          createdAt: new Date().toISOString(),
          ...(decor ? { decor } : {}),
          ...(ownerKeyHash ? { ownerKeyHash } : {}),
          ...(privateGifts ? { privateGifts: true } : {}),
        };
        data.trees[id] = tree;
        return tree;
      });
    },

    async listGifts(treeId, limit) {
      const data = await read();
      return data.gifts
        .filter((g) => g.treeId === treeId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .slice(0, limit)
        .map(summary);
    },

    async countGifts(treeId) {
      return (await read()).gifts.filter((g) => g.treeId === treeId).length;
    },

    async getGift(treeId, giftId) {
      const g = (await read()).gifts.find((x) => x.treeId === treeId && x.id === giftId);
      if (!g) return null;
      const { treeId: _treeId, ...detail } = g;
      void _treeId;
      return detail;
    },

    addGift(treeId, gift) {
      return mutate((data) => {
        const stored: StoredGift = {
          id: randomUUID(),
          treeId,
          senderName: gift.senderName,
          title: gift.title || null,
          message: gift.message,
          wrap: gift.wrap,
          ribbon: gift.ribbon,
          pattern: gift.pattern,
          shape: gift.shape,
          createdAt: new Date().toISOString(),
        };
        data.gifts.push(stored);
        return summary(stored);
      });
    },

    async hasDuplicate(treeId, senderName, message) {
      return (await read()).gifts.some(
        (g) => g.treeId === treeId && g.senderName === senderName && g.message === message,
      );
    },

    hitRateLimit(bucket, keyHash, windowSeconds) {
      return mutate((data) => {
        const now = Date.now();
        data.rateEvents = data.rateEvents.filter((e) => now - e.at < 86_400_000);
        const count = data.rateEvents.filter(
          (e) => e.bucket === bucket && e.keyHash === keyHash && now - e.at < windowSeconds * 1000,
        ).length;
        data.rateEvents.push({ bucket, keyHash, at: now });
        return count;
      });
    },
  };
}
