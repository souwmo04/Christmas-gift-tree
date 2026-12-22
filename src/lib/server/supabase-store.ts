import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { TreeDecor } from "@/lib/tree-decor";
import type { GiftDetail, GiftSummary } from "../types";
import type { GiftStore, NewGift, StoredTree } from "./store";

interface TreeRow {
  id: string;
  name: string;
  created_at: string;
  decor: TreeDecor | null;
  private_gifts: boolean | null;
  owner_key_hash: string | null;
}

interface GiftRow {
  id: string;
  tree_id: string;
  sender_name: string;
  title: string | null;
  message: string;
  wrap: GiftSummary["wrap"];
  ribbon: GiftSummary["ribbon"];
  pattern: GiftSummary["pattern"];
  shape: GiftSummary["shape"];
  created_at: string;
}

const SUMMARY_COLUMNS = "id, title, wrap, ribbon, pattern, shape, created_at";

const toTree = (r: TreeRow): StoredTree => ({
  id: r.id,
  name: r.name,
  createdAt: r.created_at,
  ...(r.decor ? { decor: r.decor } : {}),
  ...(r.owner_key_hash ? { ownerKeyHash: r.owner_key_hash } : {}),
  ...(r.private_gifts ? { privateGifts: true } : {}),
});
const TREE_COLUMNS = "id, name, created_at, decor, private_gifts, owner_key_hash";

const toSummary = (r: Pick<GiftRow, "id" | "title" | "wrap" | "ribbon" | "pattern" | "shape" | "created_at">): GiftSummary => ({
  id: r.id,
  title: r.title,
  wrap: r.wrap,
  ribbon: r.ribbon,
  pattern: r.pattern,
  shape: r.shape,
  createdAt: r.created_at,
});

export function createSupabaseStore(url: string, serviceKey: string): GiftStore {
  // Service-role client: server-side only, bypasses RLS. Never import this from client code.
  const db = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });

  return {
    kind: "supabase",

    async getTree(id) {
      const { data, error } = await db.from("trees").select(TREE_COLUMNS).eq("id", id).maybeSingle();
      if (error) throw error;
      return data ? toTree(data as TreeRow) : null;
    },

    async createTree({ id, name, decor, privateGifts, ownerKeyHash }) {
      const { data, error } = await db
        .from("trees")
        .upsert(
          { id, name, decor: decor ?? null, private_gifts: !!privateGifts, owner_key_hash: ownerKeyHash ?? null },
          { onConflict: "id", ignoreDuplicates: true },
        )
        .select(TREE_COLUMNS);
      if (error) throw error;
      const row = (data as TreeRow[] | null)?.[0];
      return row ? toTree(row) : null;
    },

    async listGifts(treeId, limit) {
      const { data, error } = await db
        .from("gifts")
        .select(SUMMARY_COLUMNS)
        .eq("tree_id", treeId)
        .order("created_at", { ascending: true })
        .limit(limit);
      if (error) throw error;
      return (data as GiftRow[]).map(toSummary);
    },

    async countGifts(treeId) {
      const { count, error } = await db
        .from("gifts")
        .select("id", { count: "exact", head: true })
        .eq("tree_id", treeId);
      if (error) throw error;
      return count ?? 0;
    },

    async getGift(treeId, giftId) {
      const { data, error } = await db
        .from("gifts")
        .select(`${SUMMARY_COLUMNS}, sender_name, message`)
        .eq("tree_id", treeId)
        .eq("id", giftId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const row = data as GiftRow;
      return { ...toSummary(row), senderName: row.sender_name, message: row.message } satisfies GiftDetail;
    },

    async addGift(treeId, gift: NewGift) {
      const { data, error } = await db
        .from("gifts")
        .insert({
          tree_id: treeId,
          sender_name: gift.senderName,
          title: gift.title || null,
          message: gift.message,
          wrap: gift.wrap,
          ribbon: gift.ribbon,
          pattern: gift.pattern,
          shape: gift.shape,
        })
        .select(SUMMARY_COLUMNS)
        .single();
      if (error) throw error;
      return toSummary(data as GiftRow);
    },

    async hasDuplicate(treeId, senderName, message) {
      const { data, error } = await db
        .from("gifts")
        .select("id")
        .eq("tree_id", treeId)
        .eq("sender_name", senderName)
        .eq("message", message)
        .limit(1);
      if (error) throw error;
      return (data?.length ?? 0) > 0;
    },

    async hitRateLimit(bucket, keyHash, windowSeconds) {
      const since = new Date(Date.now() - windowSeconds * 1000).toISOString();
      const { count, error } = await db
        .from("rate_events")
        .select("id", { count: "exact", head: true })
        .eq("bucket", bucket)
        .eq("key_hash", keyHash)
        .gte("created_at", since);
      if (error) throw error;
      const { error: insertError } = await db.from("rate_events").insert({ bucket, key_hash: keyHash });
      if (insertError) throw insertError;
      // occasional housekeeping of old events
      if (Math.random() < 0.02) {
        const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
        await db.from("rate_events").delete().lt("created_at", dayAgo);
      }
      return count ?? 0;
    },
  };
}
