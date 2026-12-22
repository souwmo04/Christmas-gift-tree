import type { PatternKey, RibbonKey, ShapeKey, WrapKey } from "./gift-styles";
import type { TreeDecor } from "./tree-decor";

export interface Tree {
  id: string;
  name: string;
  createdAt: string;
  /** missing on trees planted before decorations existed: use resolveDecor() */
  decor?: TreeDecor;
  /** only the tree's creator (holding the owner key) can open its gifts */
  privateGifts?: boolean;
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
