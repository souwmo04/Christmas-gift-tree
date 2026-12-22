"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const TRACK = "/audio/christmas-lullaby.mp3";
const STORAGE_KEY = "gift-tree:music";
const DEFAULT_VOLUME = 0.5;

interface MusicState {
  /** user preference: wants music (persisted for this visit) */
  enabled: boolean;
  playing: boolean;
  volume: number;
  /** true until the first interaction unlocks audio */
  awaitingGesture: boolean;
  toggle: () => void;
  setVolume: (v: number) => void;
}

const MusicContext = createContext<MusicState | null>(null);

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error("useMusic must be used inside <MusicProvider>");
  return ctx;
}

interface Pref {
  enabled: boolean;
  volume: number;
}

function readPref(): Pref {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Pref>;
      return {
        enabled: p.enabled !== false,
        volume: typeof p.volume === "number" ? Math.min(1, Math.max(0, p.volume)) : DEFAULT_VOLUME,
      };
    }
  } catch {
    /* ignore */
  }
  return { enabled: true, volume: DEFAULT_VOLUME };
}

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const [playing, setPlaying] = useState(false);
  const [awaitingGesture, setAwaitingGesture] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const fadeRef = useRef<number>(0);
  const level = useRef(0); // current output level (for fades)
  const prefRef = useRef<Pref>({ enabled: true, volume: DEFAULT_VOLUME });
  const wantRef = useRef(false); // is music currently meant to be playing?

  // restore preference for this visit
  useEffect(() => {
    const p = readPref();
    prefRef.current = p;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from sessionStorage after mount
    setEnabled(p.enabled);
    setVolumeState(p.volume);
  }, []);

  const persist = useCallback((p: Pref) => {
    prefRef.current = p;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch {
      /* ignore */
    }
  }, []);

  const applyLevel = useCallback((v: number) => {
    level.current = v;
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setValueAtTime(v, ctxRef.current.currentTime);
    } else if (audioRef.current) {
      audioRef.current.volume = Math.min(1, Math.max(0, v));
    }
  }, []);

  const fadeTo = useCallback(
    (target: number, ms: number, done?: () => void) => {
      cancelAnimationFrame(fadeRef.current);
      const from = level.current;
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / ms);
        const eased = k * k * (3 - 2 * k);
        applyLevel(from + (target - from) * eased);
        if (k < 1) fadeRef.current = requestAnimationFrame(step);
        else done?.();
      };
      fadeRef.current = requestAnimationFrame(step);
    },
    [applyLevel],
  );

  /** Create the audio graph lazily — must be called from a user gesture. */
  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio(TRACK);
    audio.loop = true;
    audio.preload = "auto";
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
    audioRef.current = audio;
    try {
      const AC: typeof AudioContext | undefined =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        const source = ctx.createMediaElementSource(audio);
        const gain = ctx.createGain();
        gain.gain.value = 0;
        source.connect(gain).connect(ctx.destination);
        ctxRef.current = ctx;
        gainRef.current = gain;
      } else {
        audio.volume = 0;
      }
    } catch {
      audio.volume = 0;
    }
    return audio;
  }, []);

  const unlockedRef = useRef(false); // has playback succeeded at least once?

  /** Start playback; resolves true once the browser actually lets audio play. */
  const start = useCallback((): Promise<boolean> => {
    wantRef.current = true;
    const audio = ensureAudio();
    void ctxRef.current?.resume();
    setAwaitingGesture(false);
    return Promise.resolve(audio.play())
      .then(() => {
        unlockedRef.current = true;
        if (wantRef.current) fadeTo(prefRef.current.volume, 2200);
        return true;
      })
      .catch(() => {
        // not a qualifying user gesture (e.g. a scroll) — wait for the next one
        wantRef.current = false;
        setPlaying(false);
        setAwaitingGesture(true);
        return false;
      });
  }, [ensureAudio, fadeTo]);

  const stop = useCallback(() => {
    wantRef.current = false;
    const audio = audioRef.current;
    if (!audio) return;
    fadeTo(0, 700, () => audio.pause());
  }, [fadeTo]);

  // the first real interaction anywhere unlocks audio (browsers block autoplay);
  // keep listening until playback has actually been allowed once
  useEffect(() => {
    const events = ["pointerdown", "pointerup", "touchend", "keydown", "click"] as const;
    const cleanup = () => events.forEach((ev) => window.removeEventListener(ev, onGesture, true));
    function onGesture(e: Event) {
      if (unlockedRef.current) return cleanup();
      const target = e.target as Element | null;
      if (target?.closest?.("[data-music-control]")) return; // the music button handles itself
      if (!prefRef.current.enabled) {
        setAwaitingGesture(false);
        return cleanup();
      }
      if (wantRef.current) return; // a start attempt is already in flight
      void start().then((ok) => ok && cleanup());
    }
    events.forEach((ev) => window.addEventListener(ev, onGesture, { capture: true, passive: true }));
    return cleanup;
  }, [start]);

  // tidy up on unmount
  useEffect(
    () => () => {
      cancelAnimationFrame(fadeRef.current);
      audioRef.current?.pause();
      void ctxRef.current?.close();
    },
    [],
  );

  const toggle = useCallback(() => {
    const next = !wantRef.current;
    setEnabled(next);
    persist({ ...prefRef.current, enabled: next });
    if (next) void start();
    else stop();
  }, [persist, start, stop]);

  const setVolume = useCallback(
    (v: number) => {
      const vol = Math.min(1, Math.max(0, v));
      setVolumeState(vol);
      persist({ ...prefRef.current, volume: vol });
      cancelAnimationFrame(fadeRef.current);
      if (wantRef.current) applyLevel(vol);
    },
    [applyLevel, persist],
  );

  const value = useMemo(
    () => ({ enabled, playing, volume, awaitingGesture, toggle, setVolume }),
    [enabled, playing, volume, awaitingGesture, toggle, setVolume],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}
