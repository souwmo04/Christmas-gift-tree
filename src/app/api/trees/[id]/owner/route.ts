import { isOwner, json } from "@/lib/server/service";
import { getStore, StorageNotConfiguredError } from "@/lib/server/store";
import { TREE_ID_RE } from "@/lib/validation";

/** Lets a browser check whether the owner key it holds belongs to this tree. */
export async function GET(req: Request, ctx: RouteContext<"/api/trees/[id]/owner">) {
  const { id } = await ctx.params;
  const treeId = id.toLowerCase();
  if (!TREE_ID_RE.test(treeId)) return json({ owner: false }, 404);
  try {
    const tree = await getStore().getTree(treeId);
    if (!tree) return json({ owner: false }, 404);
    return json({ owner: isOwner(tree, req) });
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) return json({ error: err.message }, 503);
    console.error("owner check failed", err);
    return json({ error: "Could not check right now." }, 500);
  }
}
