import { OG_SIZE, renderOgImage } from "@/lib/og";
import { loadTree } from "@/lib/server/service";
import { resolveDecor } from "@/lib/tree-decor";

export const alt = "A glowing Christmas tree with gifts beneath it";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let name = "A Christmas Tree";
  let count = 0;
  let decor = resolveDecor(null);
  try {
    const data = await loadTree(id.toLowerCase());
    if (data) {
      name = data.tree.name;
      count = data.gifts.length;
      decor = resolveDecor(data.tree.decor);
    }
  } catch {
    /* fall back to a generic card */
  }
  return renderOgImage({
    eyebrow: "You're invited",
    title: name,
    decor,
    subtitle: count > 0 ? `${count} ${count === 1 ? "gift is" : "gifts are"} waiting. Leave one too.` : "Come leave the very first gift.",
  });
}
