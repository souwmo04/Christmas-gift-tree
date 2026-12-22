"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { memo, useMemo } from "react";
import { GiftArt } from "@/components/gift/GiftArt";
import { decorKey, type TreeDecor } from "@/lib/tree-decor";
import type { GiftSummary } from "@/lib/types";
import { ChristmasTree, Ground, TreeBackdrop, TreeDefs } from "./ChristmasTree";
import { TreeLights } from "./TreeLights";
import { GIFT_SLOTS, SCENE_H, SCENE_W } from "./tree-geometry";

interface Props {
  decor: TreeDecor;
  gifts: GiftSummary[];
  newGiftId: string | null;
  onOpen: (gift: GiftSummary) => void;
}

const VIEWBOX = `0 0 ${SCENE_W} ${SCENE_H}`;

/** The tree itself: a still picture, painted once and never touched again. */
export const StaticTree = memo(function StaticTree({ decor, p }: { decor: TreeDecor; p: string }) {
  return (
    <svg viewBox={VIEWBOX} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <TreeDefs decor={decor} p={p} />
      <TreeBackdrop p={p} />
      <Ground decor={decor} p={p} />
      <ChristmasTree decor={decor} p={p} />
    </svg>
  );
});

export function TreeScene({ decor, gifts, newGiftId, onOpen }: Props) {
  const reduce = useReducedMotion();
  const p = `tr-${decorKey(decor)}`;

  // Gift n (in creation order) always takes slot n % 16, so positions stay stable;
  // only the most recent 16 are shown under the tree (all are listed below).
  const placed = useMemo(() => {
    const start = Math.max(0, gifts.length - GIFT_SLOTS.length);
    return gifts
      .slice(start)
      .map((gift, i) => ({ gift, slot: GIFT_SLOTS[(start + i) % GIFT_SLOTS.length], index: start + i }))
      .sort((a, b) => a.slot.y - b.slot.y);
  }, [gifts]);

  return (
    <div
      className="relative h-full w-full"
      role="img"
      aria-label={`A Christmas tree with ${gifts.length} ${gifts.length === 1 ? "gift" : "gifts"} beneath it`}
    >
      <StaticTree decor={decor} p={p} />
      <TreeLights decor={decor} p={p} />
      {/* gifts get their own layer, so hovering one never repaints the tree */}
      <svg viewBox={VIEWBOX} className="absolute inset-0 h-full w-full overflow-visible [will-change:transform]" style={{ pointerEvents: "none" }}>

      <g>
        <AnimatePresence>
          {placed.map(({ gift, slot, index }) => {
            const isNew = gift.id === newGiftId;
            return (
              <g key={gift.id} transform={`translate(${slot.x} ${slot.y}) scale(${slot.s})`}>
                <motion.g
                  role="button"
                  tabIndex={0}
                  aria-label={`Open gift ${index + 1}${gift.title ? `: ${gift.title}` : ""}`}
                  className="gift-node cursor-pointer outline-none"
                  pointerEvents="auto"
                  style={{ originX: 0.5, originY: 1 }}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: isNew ? -340 : 24, scale: isNew ? 1.15 : 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.4 } }}
                  transition={
                    isNew
                      ? { type: "spring", stiffness: 120, damping: 13, mass: 1.1, delay: 0.25 }
                      : { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : 0.6 + (index % 16) * 0.06 }
                  }
                  whileHover={reduce ? undefined : { y: -10, scale: 1.07, transition: { type: "spring", stiffness: 300, damping: 18 } }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onOpen(gift)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpen(gift);
                    }
                  }}
                >
                  <ellipse className="gift-focus" cx="0" cy="4" rx="95" ry="20" fill="none" stroke="#1b231f" strokeWidth="2.5" strokeDasharray="6 5" />
                  <GiftArt look={gift} />
                  {isNew && !reduce && <NewGiftSparkle />}
                </motion.g>
              </g>
            );
          })}
        </AnimatePresence>
      </g>
      </svg>
    </div>
  );
}

function NewGiftSparkle() {
  const rays = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);
  return (
    <g pointerEvents="none">
      <motion.circle
        cx="0"
        cy="-60"
        r="40"
        fill="none"
        stroke="#d6a443"
        strokeWidth="3"
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: [0.2, 2.6], opacity: [0, 0.9, 0] }}
        transition={{ duration: 1.4, delay: 0.9, ease: "easeOut" }}
        style={{ originX: 0.5, originY: 0.5 }}
      />
      {rays.map((a, i) => (
        <motion.circle
          key={i}
          r="4"
          fill="#e2b04f"
          initial={{ cx: 0, cy: -60, opacity: 0 }}
          animate={{ cx: Math.cos(a) * 120, cy: -60 + Math.sin(a) * 90, opacity: [0, 1, 0] }}
          transition={{ duration: 1.3, delay: 0.95, ease: "easeOut" }}
        />
      ))}
    </g>
  );
}
