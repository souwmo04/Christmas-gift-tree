"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { RIBBONS, WRAPS } from "@/lib/gift-styles";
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
      <div className="glass mx-auto max-w-lg rounded-3xl px-6 py-10 text-center">
        <p className="font-display text-2xl italic text-gold-100">The snow under the tree is still untouched…</p>
        <p className="mt-2 text-sm text-champagne/65">Be the very first to leave a gift.</p>
        <button
          type="button"
          onClick={onLeaveGift}
          className="btn-gold mt-6 rounded-full px-6 py-3 text-sm font-semibold tracking-wide"
        >
          Leave the first gift ✦
        </button>
      </div>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        <AnimatePresence initial={false}>
          {shown.map((g, i) => {
            const number = gifts.length - i;
            const isNew = g.id === newGiftId;
            return (
              <motion.li
                key={g.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: (i % 4) * 0.05 }}
              >
                <button
                  type="button"
                  onClick={() => onOpen(g)}
                  className={`group glass relative flex w-full flex-col items-center overflow-hidden rounded-3xl px-3 pb-4 pt-3 text-center transition duration-500 hover:-translate-y-1.5 hover:border-gold-200/40 hover:shadow-[0_20px_50px_-20px_rgba(233,196,106,0.5)] ${
                    isNew ? "border-gold-200/60 shadow-[0_0_40px_-8px_rgba(233,196,106,0.6)]" : ""
                  }`}
                  aria-label={`Open gift number ${number}${g.title ? `: ${g.title}` : ""}`}
                >
                  <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                    style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,210,130,0.18), transparent 65%)" }}
                  />
                  <span className="absolute left-3 top-2.5 text-[10px] tabular-nums tracking-widest text-champagne/40">
                    #{number}
                  </span>
                  {isNew && (
                    <span className="absolute right-3 top-2.5 rounded-full bg-gold-300/20 px-2 py-0.5 text-[9px] uppercase tracking-widest text-gold-100">
                      New
                    </span>
                  )}
                  <span className="relative block h-24 w-28 transition duration-500 group-hover:scale-105 sm:h-28 sm:w-32">
                    <GiftIcon look={g} glow className="h-full w-full" />
                  </span>
                  <span className="relative mt-1 line-clamp-1 font-display text-lg italic text-gold-100">
                    {g.title || "A little gift"}
                  </span>
                  <span className="relative mt-0.5 text-[11px] text-champagne/50">
                    {WRAPS[g.wrap].label} · {RIBBONS[g.ribbon].label.toLowerCase()} ribbon
                  </span>
                  <span className="relative mt-0.5 h-4 text-[11px] text-champagne/40">{now ? ago(g.createdAt, now) : ""}</span>
                  <span className="relative mt-3 text-[11px] uppercase tracking-[0.25em] text-gold-200/70 transition group-hover:text-gold-100">
                    Open ✦
                  </span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {gifts.length > visible && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE)}
            className="btn-ghost rounded-full px-6 py-2.5 text-sm"
          >
            Show more gifts ({gifts.length - visible} more)
          </button>
        </div>
      )}
    </>
  );
}
