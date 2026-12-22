"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { getChristmasState, type ChristmasState } from "@/lib/countdown";

function useChristmasClock() {
  const [state, setState] = useState<ChristmasState | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setState(getChristmasState(new Date()));
      // align to the next whole second for smooth, drift-free updates
      timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);
  return state;
}

function Unit({ value, label }: { value: number | null; label: string }) {
  const text = value === null ? "--" : String(value).padStart(2, "0");
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className="relative inline-block h-[1.15em] w-[1.25em] overflow-hidden text-center align-bottom">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: "-70%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "70%", opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 font-display leading-[1.15] lining-nums tabular-nums text-ink"
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="font-sans text-[13px] text-ink-mute">{label}</span>
    </span>
  );
}

export function Countdown() {
  const state = useChristmasClock();

  if (state?.kind === "christmas") {
    return (
      <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-ink" role="status">
        <span className="font-display text-3xl italic">Merry Christmas!</span>
        <span className="mt-1 block text-sm text-ink-soft">It&apos;s Christmas Day — open your gifts.</span>
      </motion.p>
    );
  }

  const nextYear = state?.kind === "countdown" && state.target.getFullYear() > new Date().getFullYear();
  const c = state?.kind === "countdown" ? state : null;

  return (
    <div role="timer" aria-live="off" aria-label="Countdown to Christmas">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[1.65rem]">
        <Unit value={c ? c.days : null} label={c?.days === 1 ? "day" : "days"} />
        <Unit value={c ? c.hours : null} label="h" />
        <Unit value={c ? c.minutes : null} label="m" />
        <Unit value={c ? c.seconds : null} label="s" />
      </div>
      <p className="mt-1 text-[13px] text-ink-mute">{nextYear ? "until next Christmas" : "until Christmas morning"}</p>
    </div>
  );
}
