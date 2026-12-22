import { isOwner, json } from "@/lib/server/service";
import { getStore, StorageNotConfiguredError } from "@/lib/server/store";
import { GIFT_ID_RE, TREE_ID_RE } from "@/lib/validation";

/** Opening a gift reveals its sender and message. */
export async function GET(req: Request, ctx: RouteContext<"/api/trees/[id]/gifts/[giftId]">) {
  const { id, giftId } = await ctx.params;
  const treeId = id.toLowerCase();
  if (!TREE_ID_RE.test(treeId) || !GIFT_ID_RE.test(giftId)) return json({ error: "Gift not found." }, 404);
  try {
    const store = getStore();
    const tree = await store.getTree(treeId);
    if (!tree) return json({ error: "Gift not found." }, 404);
    if (tree.privateGifts && !isOwner(tree, req)) {
      return json({ error: "Only the person who planted this tree can open its gifts.", locked: true }, 403);
    }
    const gift = await store.getGift(treeId, giftId);
    if (!gift) return json({ error: "Gift not found." }, 404);
    return json({ gift });
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) return json({ error: err.message }, 503);
    console.error("open gift failed", err);
    return json({ error: "This gift is stuck. Please try again." }, 500);
  }
}
