import type { PatternKey, RibbonKey, ShapeKey, WrapKey } from "./gift-styles";

export interface Tree {
  id: string;
  name: string;
  createdAt: string;
}

/** What everyone sees under the tree — no sender or message until opened. */
export interface GiftSummary {
  id: string;
  title: string | null;
  wrap: WrapKey;
  ribbon: RibbonKey;
  pattern: PatternKey;
  shape: ShapeKey;
  createdAt: string;
}

/** Revealed when a gift is opened. */
export interface GiftDetail extends GiftSummary {
  senderName: string;
  message: string;
}

export interface TreeWithGifts {
  tree: Tree;
  gifts: GiftSummary[];
}
