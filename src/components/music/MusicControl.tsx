"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { CSSProperties } from "react";
import { useMusic } from "./MusicProvider";

export function MusicControl() {
  const { playing, volume, awaitingGesture, enabled, toggle, setVolume } = useMusic();
  const showHint = awaitingGesture && enabled;

  return (
    <div data-music-control className="relative flex items-center gap-2">
      <div className="group/music flex items-center gap-2 rounded-full py-1 pl-1 pr-1 transition hover:bg-white/50 hover:pr-3">
        <button
          type="button"
          onClick={toggle}
          aria-pressed={playing}
          aria-label={playing ? "Turn music off" : "Turn music on"}
          title={playing ? "Turn music off" : "Turn music on"}
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink ring-1 ring-ink/15 transition hover:ring-ink/40"
        >
          <span className={`flex h-4 items-end gap-[3px] ${playing ? "" : "eq-paused"}`} aria-hidden>
            {[0, 0.25, 0.1, 0.4].map((d, i) => (
              <span
                key={i}
                className={`eq-bar block w-[2px] rounded-full bg-ink ${playing ? "" : "opacity-50"}`}
                style={{ height: "100%", transform: playing ? undefined : "scaleY(0.3)", "--delay": `${-d}s` } as CSSProperties}
              />
            ))}
          </span>
        </button>
        <label className="hidden items-center gap-2 group-hover/music:flex group-focus-within/music:flex">
          <span className="sr-only">Music volume</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="range w-16 sm:w-20"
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
            className="absolute right-0 top-full mt-2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-[11px] tracking-wide text-paper-50"
          >
            ♪ Tap anywhere for music
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
