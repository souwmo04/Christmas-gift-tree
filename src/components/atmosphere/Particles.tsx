"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  alpha: number;
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  speed: number;
}

/** Pre-render a soft round sprite once, then blit it (much cheaper than gradients per frame). */
function sprite(color: [number, number, number], size: number, hardness: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const [r, gg, b] = color;
  grad.addColorStop(0, `rgba(${r},${gg},${b},1)`);
  grad.addColorStop(hardness, `rgba(${r},${gg},${b},0.85)`);
  grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/**
 * Gentle snowfall + a little gold dust on a single full-screen canvas.
 * Adapts particle counts to screen size, caps DPR, pauses when hidden,
 * and slows down for prefers-reduced-motion.
 */
export function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // on paper, a flake is a white core with a cool grey rim so it reads against the light
    const snowSprite = (() => {
      const size = 64;
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(255,255,255,0.9)");
      grad.addColorStop(0.6, "rgba(214,222,228,0.35)");
      grad.addColorStop(1, "rgba(214,222,228,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return c;
    })();
    const goldSprite = sprite([214, 164, 67], 64, 0.2);

    let w = 0;
    let h = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let motes: Mote[] = [];
    let raf = 0;
    let last = performance.now();
    let wind = 0;

    const newFlake = (y?: number): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * w,
        y: y ?? Math.random() * h,
        r: 1.2 + depth * depth * 3.4,
        vy: 10 + depth * 30,
        sway: 6 + depth * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.5 + depth * 0.45,
      };
    };

    const newMote = (y?: number): Mote => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      r: 1 + Math.random() * 2.2,
      vy: -(4 + Math.random() * 10),
      vx: (Math.random() - 0.5) * 6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.6,
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const area = w * h;
      const flakeCount = Math.round(Math.min(90, Math.max(30, area / 18000)) * (reduce ? 0.4 : 1));
      const moteCount = Math.round(Math.min(14, Math.max(6, area / 110000)) * (reduce ? 0.5 : 1));
      flakes = Array.from({ length: flakeCount }, () => newFlake());
      motes = Array.from({ length: moteCount }, () => newMote());
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000) * (reduce ? 0.35 : 1);
      last = now;
      const t = now / 1000;
      wind = Math.sin(t * 0.13) * 8 + Math.sin(t * 0.041) * 6;

      ctx.clearRect(0, 0, w, h);

      ctx.globalCompositeOperation = "source-over";
      for (const m of motes) {
        m.y += m.vy * dt;
        m.x += (m.vx + Math.sin(t * 0.5 + m.phase) * 4) * dt;
        if (m.y < -10) Object.assign(m, newMote(h + 10));
        const flicker = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * m.speed + m.phase));
        ctx.globalAlpha = flicker * 0.45;
        const s = m.r * 3;
        ctx.drawImage(goldSprite, m.x - s / 2, m.y - s / 2, s, s);
      }

      ctx.globalCompositeOperation = "source-over";
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += (wind * (f.r / 3) + Math.cos(t * 0.8 + f.phase) * f.sway * 0.25) * dt;
        if (f.y > h + 6) Object.assign(f, newFlake(-6));
        if (f.x > w + 6) f.x = -6;
        else if (f.x < -6) f.x = w + 6;
        ctx.globalAlpha = f.alpha;
        const s = f.r * 3.4;
        ctx.drawImage(snowSprite, f.x - s / 2, f.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[25]" aria-hidden />;
}
