import { checkRateLimits, clientKey, isSameOrigin, json, keyMatches, parseOwnerKey } from "@/lib/server/service";
import { getStore, StorageNotConfiguredError } from "@/lib/server/store";

const NO_MATCH = "That key doesn't match any tree. Check it and try again.";

/** "My tree": find a tree from its owner key. */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ error: "Forbidden" }, 403);

  let raw: unknown;
  try {
    raw = ((await req.json()) as { key?: unknown }).key;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (typeof raw !== "string" || raw.length > 120) return json({ error: NO_MATCH }, 404);

  try {
    // keys can't be guessed in practice, but keep anyone from trying many
    const retry = await checkRateLimits(clientKey(req), [
      { bucket: "key:hour", windowSeconds: 3600, max: 20 },
      { bucket: "key:day", windowSeconds: 86_400, max: 60 },
    ]);
    if (retry) {
      return json({ error: "Too many tries. Please wait a while and try again." }, 429, { "Retry-After": String(retry) });
    }

    const parsed = parseOwnerKey(raw);
    if (!parsed) return json({ error: NO_MATCH }, 404);
    const tree = await getStore().getTree(parsed.treeId);
    if (!tree || !keyMatches(tree, parsed.key)) return json({ error: NO_MATCH }, 404);
    return json({ tree: { id: tree.id, name: tree.name }, key: parsed.key });
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) return json({ error: err.message }, 503);
    console.error("find tree failed", err);
    return json({ error: "Could not look that up right now. Please try again." }, 500);
  }
}
