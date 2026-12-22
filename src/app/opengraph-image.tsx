import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "A Little Christmas Magic — a glowing Christmas gift tree";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Christmas Gift Tree",
    title: "A Little Christmas Magic",
    subtitle: "Every little gift carries a little piece of love.",
  });
}
