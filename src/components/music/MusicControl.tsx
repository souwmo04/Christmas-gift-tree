"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { CSSProperties } from "react";
import { useMusic } from "./MusicProvider";

export function MusicControl() {
  const { playing, volume, awaitingGesture, enabled, toggle, setVolume } = useMusic();
  const showHint = awaitingGesture && enabled;

  return (
    <div data-music-control className="relative flex items-center gap-2">
      <div className="glass flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3">
        <button
          type="button"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? "Turn music off" : "Turn music on"}
          title={playing ? "Turn music off" : "Turn music on"}
          className="group flex h-9 w-9 items-center justify-center rounded-full bg-gold-300/15 text-gold-200 ring-1 ring-gold-300/30 transition hover:bg-gold-300/25"
        >
          <span className={`flex h-4 items-end gap-[3px] ${playing ? "" : "eq-paused"}`} aria-hidden>
            {[0, 0.25, 0.1, 0.4].map((d, i) => (
              <span
                key={i}
                className={`eq-bar block w-[3px] rounded-full bg-gold-200 ${playing ? "" : "opacity-60"}`}
                style={{ height: "100%", transform: playing ? undefined : "scaleY(0.3)", "--delay": `${-d}s` } as CSSProperties}
              />
            ))}
          </span>
        </button>
        <label className="flex items-center gap-2">
          <span className="sr-only">Music volume</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="range-gold w-16 sm:w-20"
            style={{ "--fill": `${Math.round(volume * 100)}%` } as CSSProperties}
            aria-label="Music volume"
          />
        </label>
      </div>
      <AnimatePresence>
        {showHint && (
          <motion.button
            type="button"
            onClick={toggle}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ delay: 1.5, duration: 0.6 }}
            className="absolute right-0 top-full mt-2 whitespace-nowrap rounded-full bg-night-900/80 px-3 py-1 text-[11px] tracking-wide text-gold-100 ring-1 ring-gold-300/25 backdrop-blur"
          >
            ♪ Tap anywhere for music
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
