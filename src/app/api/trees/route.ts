import { possessive } from "@/lib/config";
import { checkRateLimits, clientKey, createTree, isSameOrigin, json } from "@/lib/server/service";
import { StorageNotConfiguredError } from "@/lib/server/store";
import { fieldErrors, treeInputSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ error: "Forbidden" }, 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const parsed = treeInputSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "Please check the form.", fields: fieldErrors(parsed.error) }, 422);
  }
  const { ownerName, decor, privateGifts, website, elapsedMs } = parsed.data;

  // Honeypot: bots fill hidden fields; quietly refuse.
  if (website) return json({ error: "Please try again." }, 400);
  if (typeof elapsedMs === "number" && elapsedMs < 1200) {
    return json({ error: "Slow down a little — take a breath of winter air and try again." }, 429);
  }

  try {
    const retry = await checkRateLimits(clientKey(req), [
      { bucket: "tree:hour", windowSeconds: 3600, max: 6 },
      { bucket: "tree:day", windowSeconds: 86_400, max: 20 },
    ]);
    if (retry) {
      return json({ error: "You've planted a lot of trees! Please try again later." }, 429, {
        "Retry-After": String(retry),
      });
    }

    const { tree, ownerKey } = await createTree(`${possessive(ownerName)} Christmas Tree`, decor, !!privateGifts);
    // the owner key is shown once, to its creator; only its hash is stored
    return json(ownerKey ? { tree, ownerKey } : { tree }, 201);
  } catch (err) {
    if (err instanceof StorageNotConfiguredError) return json({ error: err.message }, 503);
    console.error("create tree failed", err);
    return json({ error: "The elves dropped something. Please try again." }, 500);
  }
}
