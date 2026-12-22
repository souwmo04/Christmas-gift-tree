import { json, loadTree } from "@/lib/server/service";
import { StorageNotConfiguredError } from "@/lib/server/store";

export async function GET(_req: Request, ctx: RouteContext<"/api/trees/[id]">) {
  const { id } = await ctx.params;
  try {
    const data = await loadTree(id.toLowerCase());
    if (!data) return json({ error: "Tree not found." }, 404);
    return json(data);
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) return json({ error: err.message }, 503);
    console.error("load tree failed", err);
    return json({ error: "Could not load this tree." }, 500);
  }
}
