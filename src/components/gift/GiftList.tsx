"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { PATTERNS, WRAPS } from "@/lib/gift-styles";
import type { GiftSummary } from "@/lib/types";
import { GiftIcon } from "./GiftArt";

const PAGE = 24;

function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now()); // eslint-disable-line react-hooks/set-state-in-effect -- client clock only
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

const rtf = typeof Intl !== "undefined" ? new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }) : null;

function ago(iso: string, now: number) {
  const diff = (new Date(iso).getTime() - now) / 1000;
  const abs = Math.abs(diff);
  if (!rtf) return "";
  if (abs < 60) return "just now";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}

interface Props {
  gifts: GiftSummary[];
  newGiftId: string | null;
  onOpen: (gift: GiftSummary) => void;
  onLeaveGift: () => void;
}

export function GiftList({ gifts, newGiftId, onOpen, onLeaveGift }: Props) {
  const [visible, setVisible] = useState(PAGE);
  const now = useNow();
  const newestFirst = [...gifts].reverse();
  const shown = newestFirst.slice(0, visible);

  if (gifts.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <p className="font-display text-3xl font-light italic text-ink">The snow is still untouched…</p>
        <p className="mt-2 text-[15px] text-ink-soft">Be the very first to leave a gift.</p>
        <button type="button" onClick={onLeaveGift} className="btn-ink mt-6 rounded-full px-7 py-3.5 text-[15px] font-medium">
          Leave the first gift
        </button>
      </div>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        <AnimatePresence initial={false}>
          {shown.map((g, i) => {
            const number = gifts.length - i;
            const isNew = g.id === newGiftId;
            return (
              <motion.li
                key={g.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: (i % 5) * 0.05 }}
              >
                <button
                  type="button"
                  onClick={() => onOpen(g)}
                  className="group flex w-full flex-col text-left"
                  aria-label={`Open gift number ${number}${g.title ? `: ${g.title}` : ""}`}
                >
                  <span
                    className={`relative flex aspect-[5/4] w-full items-center justify-center overflow-hidden rounded-[22px] bg-[radial-gradient(circle_at_50%_38%,#fffdf9,#ebe4d8)] transition duration-500 group-hover:shadow-[0_24px_40px_-26px_rgba(60,40,20,0.55)] ${
                      isNew ? "ring-2 ring-ink" : "ring-1 ring-ink/5"
                    }`}
                  >
                    <span className="absolute left-3.5 top-3 text-[11px] tabular-nums text-ink-mute">No. {number}</span>
                    {isNew && (
                      <span className="absolute right-3 top-2.5 rounded-full bg-ink px-2 py-0.5 text-[10px] uppercase tracking-widest text-paper-50">
                        New
                      </span>
                    )}
                    <span className="block h-[68%] w-[68%] transition duration-500 group-hover:-translate-y-1.5 group-hover:scale-105">
                      <GiftIcon look={g} glow className="h-full w-full" />
                    </span>
                  </span>
                  <span className="mt-3 line-clamp-1 font-display text-lg leading-snug text-ink">{g.title || "A little gift"}</span>
                  <span className="mt-0.5 flex items-center justify-between gap-2 text-[12px] text-ink-mute">
                    <span className="truncate">
                      {WRAPS[g.wrap].label} · {PATTERNS[g.pattern].label.toLowerCase()}
                    </span>
                    <span className="shrink-0">{now ? ago(g.createdAt, now) : ""}</span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {gifts.length > visible && (
        <div className="mt-10 text-center">
          <button type="button" onClick={() => setVisible((v) => v + PAGE)} className="btn-line rounded-full px-6 py-3 text-sm">
            Show more gifts ({gifts.length - visible} more)
          </button>
        </div>
      )}
    </>
  );
}
