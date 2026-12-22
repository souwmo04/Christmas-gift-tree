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
    <div className="glass relative flex min-w-0 flex-1 flex-col items-center overflow-hidden rounded-2xl px-2 pb-2.5 pt-3 sm:px-4">
      <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-gold-200/50 to-transparent" />
      <div className="relative h-[2.6rem] w-full overflow-hidden text-center sm:h-[3.1rem]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: "-60%", opacity: 0, filter: "blur(2px)" }}
            animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
            exit={{ y: "60%", opacity: 0, filter: "blur(2px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 font-display text-[2.3rem] font-medium leading-none lining-nums tabular-nums text-gold-100 sm:text-5xl"
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1 text-[10px] uppercase tracking-[0.22em] text-champagne/60 sm:text-[11px]">{label}</span>
    </div>
  );
}

export function Countdown() {
  const state = useChristmasClock();

  if (state?.kind === "christmas") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass relative overflow-hidden rounded-3xl px-6 py-5 text-center"
        role="status"
      >
        <div className="light-rays pointer-events-none absolute -inset-1/2 opacity-60" />
        <p className="relative font-script text-5xl text-gold-gradient sm:text-6xl">Merry Christmas!</p>
        <p className="relative mt-2 text-sm text-champagne/80">
          It&apos;s Christmas Day — open your gifts and let the magic in.
        </p>
      </motion.div>
    );
  }

  const nextYear = state?.kind === "countdown" && state.target.getFullYear() > new Date().getFullYear();

  return (
    <div role="timer" aria-live="off" aria-label="Countdown to Christmas">
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-gold-200/80">
        {nextYear ? "Until next Christmas" : "Until Christmas morning"}
      </p>
      <div className="flex gap-2 sm:gap-3">
        <Unit value={state?.kind === "countdown" ? state.days : null} label="Days" />
        <Unit value={state?.kind === "countdown" ? state.hours : null} label="Hours" />
        <Unit value={state?.kind === "countdown" ? state.minutes : null} label="Minutes" />
        <Unit value={state?.kind === "countdown" ? state.seconds : null} label="Seconds" />
      </div>
    </div>
  );
}
