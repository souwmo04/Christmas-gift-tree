import { MAX_GIFTS_PER_TREE } from "@/lib/config";
import { checkRateLimits, clientKey, isSameOrigin, json } from "@/lib/server/service";
import { getStore, StorageNotConfiguredError } from "@/lib/server/store";
import { fieldErrors, giftInputSchema, TREE_ID_RE } from "@/lib/validation";

export async function POST(req: Request, ctx: RouteContext<"/api/trees/[id]/gifts">) {
  if (!isSameOrigin(req)) return json({ error: "Forbidden" }, 403);

  const treeId = (await ctx.params).id.toLowerCase();
  if (!TREE_ID_RE.test(treeId)) return json({ error: "Tree not found." }, 404);

  const raw = await req.text();
  if (raw.length > 8_000) return json({ error: "That gift is too big to wrap." }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const parsed = giftInputSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "Please check your gift.", fields: fieldErrors(parsed.error) }, 422);
  }
  const { website, elapsedMs, ...gift } = parsed.data;

  // Spam protection: honeypot + minimum time spent writing.
  if (website) return json({ error: "Please try again." }, 400);
  if (typeof elapsedMs === "number" && elapsedMs < 2500) {
    return json({ error: "That was quick! Take a moment with your message and try again." }, 429);
  }

  try {
    const store = getStore();
    const tree = await store.getTree(treeId);
    if (!tree) return json({ error: "Tree not found." }, 404);

    const retry = await checkRateLimits(clientKey(req), [
      { bucket: `gift:${treeId}:10m`, windowSeconds: 600, max: 5 },
      { bucket: "gift:day", windowSeconds: 86_400, max: 40 },
    ]);
    if (retry) {
      return json({ error: "So generous! Please wait a little before leaving another gift." }, 429, {
        "Retry-After": String(retry),
      });
    }

    if ((await store.countGifts(treeId)) >= MAX_GIFTS_PER_TREE) {
      return json({ error: "This tree is overflowing with gifts — there's no room for more." }, 409);
    }
    if (await store.hasDuplicate(treeId, gift.senderName, gift.message)) {
      return json({ error: "This gift is already waiting under the tree." }, 409);
    }

    const created = await store.addGift(treeId, gift);
    return json({ gift: created }, 201);
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) return json({ error: err.message }, 503);
    console.error("add gift failed", err);
    return json({ error: "The elves dropped your gift. Please try again." }, 500);
  }
}
