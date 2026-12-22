"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { WRAPS } from "@/lib/gift-styles";
import type { GiftDetail, GiftSummary } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { GiftIcon } from "./GiftArt";

interface Props {
  gift: GiftSummary | null;
  treeId: string;
  onClose: () => void;
  onLeaveGift: () => void;
}

type Phase = "shake" | "open" | "reveal";

// burst of sparkles, spread with the golden angle (deterministic, no Math.random in render)
const PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const k = (i * 0.618034) % 1;
  const a = -Math.PI / 2 + (k - 0.5) * Math.PI * 1.3;
  const d = 120 + ((i * 37) % 17) * 10;
  return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 3 + (i % 5), delay: ((i * 7) % 10) * 0.03, i };
});

export function OpenGiftModal({ gift, treeId, onClose, onLeaveGift }: Props) {
  // keep the last gift around so the exit animation still has something to render
  const [shown, setShown] = useState<GiftSummary | null>(gift);
  if (gift && gift !== shown) setShown(gift);

  return (
    <Modal open={!!gift} onClose={onClose} label="Opening a gift" bare className="max-w-lg">
      {shown && <GiftStage key={shown.id} gift={shown} treeId={treeId} onClose={onClose} onLeaveGift={onLeaveGift} />}
    </Modal>
  );
}

function GiftStage({ gift, treeId, onClose, onLeaveGift }: Props & { gift: GiftSummary }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(reduce ? "open" : "shake");
  const [detail, setDetail] = useState<GiftDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timerDone, setTimerDone] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/trees/${encodeURIComponent(treeId)}/gifts/${gift.id}`, { signal: ctrl.signal })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "This gift seems stuck. Please try again.");
        setDetail(data.gift as GiftDetail);
      })
      .catch((e: Error) => {
        if (e.name !== "AbortError") setError(e.message || "This gift seems stuck. Please try again.");
      });
    return () => ctrl.abort();
  }, [gift.id, treeId]);

  useEffect(() => {
    const timers = reduce
      ? [setTimeout(() => setTimerDone(true), 250)]
      : [setTimeout(() => setPhase("open"), 1100), setTimeout(() => setTimerDone(true), 1750)];
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  const ready = timerDone && (detail || error);
  const current: Phase = ready ? "reveal" : phase;
  const opened = current !== "shake";

  const created = new Date(gift.createdAt);

  return (
    <div className="relative flex min-h-[78svh] flex-col items-center justify-end px-4 pb-6 sm:min-h-[620px] sm:justify-center">
      {/* light burst */}
      <AnimatePresence>
        {opened && (
          <motion.div
            className="pointer-events-none absolute left-1/2 top-[58%] -z-0 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          >
            <div className="light-rays absolute inset-0 opacity-90" />
            <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(255,230,170,0.55),rgba(255,190,90,0.12)_45%,transparent_70%)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* sparkles */}
      {opened && !reduce && (
        <div className="pointer-events-none absolute left-1/2 top-[62%]">
          {PARTICLES.map((p) => (
            <motion.span
              key={p.i}
              className="absolute block rounded-full bg-gold-100"
              style={{ width: p.s, height: p.s, boxShadow: "0 0 10px 2px rgba(255,214,140,0.8)" }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
              animate={{ x: p.x, y: p.y, opacity: [0, 1, 0], scale: [0.4, 1, 0.6] }}
              transition={{ duration: 1.6, delay: p.delay, ease: "easeOut" }}
            />
          ))}
        </div>
      )}

      {/* the note */}
      <AnimatePresence>
        {current === "reveal" && (
          <motion.article
            className="paper relative z-10 mb-[-28px] w-full max-w-md rounded-[22px] px-6 pb-7 pt-7 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7),0_0_60px_-10px_rgba(255,210,130,0.45)] sm:px-9"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 160, scale: 0.5, rotateX: 35 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 40, scale: 0.9, transition: { duration: 0.35 } }}
            transition={{ type: "spring", stiffness: 110, damping: 16 }}
            style={{ transformPerspective: 900 }}
            aria-live="polite"
          >
            <div className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#c9a45a]/50" />
            <div className="pointer-events-none absolute inset-3 rounded-[13px] border border-[#c9a45a]/20" />
            {error ? (
              <div className="relative text-center">
                <p className="font-display text-2xl italic">Oh no…</p>
                <p className="mt-3 text-[15px] text-[#5a4526]">{error}</p>
              </div>
            ) : (
              detail && (
                <motion.div
                  className="relative"
                  initial="hidden"
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } } }}
                >
                  <Line>
                    <p className="text-center text-[10px] uppercase tracking-[0.35em] text-[#9a7a3e]">A gift from</p>
                  </Line>
                  <Line>
                    <h3 className="mt-1 break-words text-center font-script text-[2.6rem] leading-tight text-[#8a1527] sm:text-5xl">
                      {detail.senderName}
                    </h3>
                  </Line>
                  {detail.title && (
                    <Line>
                      <p className="mt-1 break-words text-center font-display text-xl italic text-[#6b5228]">
                        “{detail.title}”
                      </p>
                    </Line>
                  )}
                  <Line>
                    <div className="my-4 flex items-center justify-center gap-3 text-[#c9a45a]" aria-hidden>
                      <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#c9a45a]" />
                      ✦
                      <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#c9a45a]" />
                    </div>
                  </Line>
                  <Line>
                    <p className="max-h-[38svh] overflow-y-auto whitespace-pre-wrap break-words font-display text-[1.28rem] leading-relaxed text-[#3a2a14] sm:max-h-64">
                      {detail.message}
                    </p>
                  </Line>
                  <Line>
                    <p className="mt-5 text-right text-xs text-[#9a7a3e]">
                      Left under the tree on{" "}
                      {created.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
                    </p>
                  </Line>
                </motion.div>
              )
            )}
          </motion.article>
        )}
      </AnimatePresence>

      {/* the box */}
      <motion.div
        className="relative z-0 h-48 w-56 sm:h-56 sm:w-64"
        animate={
          current === "shake"
            ? { rotate: [0, -5, 5, -4, 4, -2, 0], y: [0, -6, 0, -4, 0], scale: 1 }
            : current === "reveal"
              ? { rotate: 0, y: 8, scale: 0.78, opacity: 0.95 }
              : { rotate: 0, y: 0, scale: 1.04 }
        }
        transition={
          current === "shake" ? { duration: 0.9, ease: "easeInOut" } : { type: "spring", stiffness: 140, damping: 16 }
        }
      >
        <GiftIcon
          look={gift}
          glow
          inner
          className="h-full w-full drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)]"
          lidAnimate={
            opened ? { y: -150, x: 70, rotate: 24, opacity: 0 } : { y: [0, -4, 0], x: 0, rotate: 0, opacity: 1 }
          }
          lidTransition={
            opened ? { duration: 0.9, ease: [0.3, 0.7, 0.4, 1] } : { duration: 0.45, repeat: 1, ease: "easeInOut" }
          }
        />
      </motion.div>

      {/* actions */}
      <AnimatePresence>
        {current === "reveal" && (
          <motion.div
            className="relative z-10 mt-6 flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.8 } }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              data-autofocus
              onClick={onClose}
              className="btn-ghost flex-1 rounded-full px-5 py-3 text-sm font-medium tracking-wide"
            >
              Wrap it back up
            </button>
            <button
              type="button"
              onClick={onLeaveGift}
              className="btn-gold flex-1 rounded-full px-5 py-3 text-sm font-semibold tracking-wide"
            >
              Leave a gift too ✦
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {current !== "reveal" && (
        <p className="relative mt-6 text-sm italic text-champagne/70">
          {current === "shake" ? `Something ${WRAPS[gift.wrap].label.toLowerCase()} and lovely…` : "Opening…"}
        </p>
      )}
    </div>
  );
}

function Line({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 10, filter: "blur(4px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
