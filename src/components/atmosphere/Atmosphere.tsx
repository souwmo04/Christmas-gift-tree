"use client";

import { useEffect, type CSSProperties } from "react";
import { Particles } from "./Particles";

// deterministic starfield
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}
const r = seeded(1225);
const STARS = Array.from({ length: 110 }, () => ({
  x: +(r() * 100).toFixed(2),
  y: +(r() * 62).toFixed(2),
  s: +(0.4 + r() * 1.3).toFixed(2),
  o: +(0.25 + r() * 0.65).toFixed(2),
  tw: r() < 0.3,
  d: +(2 + r() * 5).toFixed(2),
  dl: +(-r() * 6).toFixed(2),
}));

const BOKEH = [
  { x: 8, y: 70, s: 140, c: "255,196,110", o: 0.22, d: 9 },
  { x: 88, y: 64, s: 180, c: "255,210,140", o: 0.18, d: 11 },
  { x: 18, y: 30, s: 90, c: "255,214,150", o: 0.12, d: 8 },
  { x: 76, y: 22, s: 110, c: "120,230,180", o: 0.07, d: 12 },
  { x: 95, y: 88, s: 120, c: "255,120,110", o: 0.1, d: 10 },
  { x: 3, y: 92, s: 160, c: "255,200,120", o: 0.16, d: 13 },
];

// distant village windows on the far hills
const WINDOWS = Array.from({ length: 26 }, () => ({
  x: +(2 + r() * 96).toFixed(2),
  y: +(r() * 1).toFixed(2),
  d: +(2.5 + r() * 4).toFixed(2),
  dl: +(-r() * 5).toFixed(2),
}));

const vars = (o: Record<string, string | number | undefined>) => o as CSSProperties;

/** Fixed, layered Christmas-night background + parallax driver. */
export function Atmosphere() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const root = document.documentElement;
    const onMove = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          root.style.setProperty("--px", px.toFixed(3));
          root.style.setProperty("--py", py.toFixed(3));
          raf = 0;
        });
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* sky */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(130% 75% at 50% -5%, #17295a 0%, #0c1735 38%, #070e22 62%, #050a17 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[55%]"
          style={{ background: "linear-gradient(to bottom, transparent, rgba(3,20,15,0.55) 70%, #03110c)" }}
        />

        {/* aurora-ish emerald veil */}
        <div className="parallax absolute -left-[10%] top-[4%] h-[45%] w-[70%]" style={vars({ "--depth": -6 })}>
          <div
            className="h-full w-full opacity-40 blur-3xl"
            style={{ background: "radial-gradient(ellipse at 40% 50%, rgba(46,170,120,0.35), transparent 65%)" }}
          />
        </div>
        <div className="parallax absolute right-[-15%] top-[10%] h-[40%] w-[60%]" style={vars({ "--depth": -4 })}>
          <div
            className="h-full w-full opacity-30 blur-3xl"
            style={{ background: "radial-gradient(ellipse at 60% 50%, rgba(60,110,200,0.35), transparent 65%)" }}
          />
        </div>

        {/* stars */}
        <div className="parallax absolute inset-0" style={vars({ "--depth": 4 })}>
          {STARS.map((s, i) => (
            <span
              key={i}
              className={`absolute rounded-full bg-white ${s.tw ? "light-glow" : ""}`}
              style={vars({
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.s * 2,
                height: s.s * 2,
                opacity: s.o,
                boxShadow: s.s > 1.2 ? "0 0 6px rgba(255,255,255,0.8)" : undefined,
                "--dur": `${s.d}s`,
                "--delay": `${s.dl}s`,
              })}
            />
          ))}
        </div>

        {/* moon */}
        <div className="parallax absolute right-[9%] top-[9%]" style={vars({ "--depth": 7 })}>
          <div className="relative h-16 w-16 md:h-24 md:w-24">
            <div className="absolute -inset-16 rounded-full bg-[radial-gradient(circle,rgba(255,240,205,0.22),transparent_65%)]" />
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: "radial-gradient(circle at 35% 35%, #fffaf0, #f1e2bf 55%, #cbb68a)",
                boxShadow: "0 0 40px rgba(255,236,190,0.45), inset -8px -6px 18px rgba(120,95,50,0.35)",
              }}
            />
            <div className="absolute left-[55%] top-[30%] h-[18%] w-[18%] rounded-full bg-[#d9c79c]/50" />
            <div className="absolute left-[30%] top-[58%] h-[12%] w-[12%] rounded-full bg-[#d9c79c]/40" />
          </div>
        </div>

        {/* bokeh */}
        {BOKEH.map((b, i) => (
          <div
            key={i}
            className="parallax absolute"
            style={vars({ left: `${b.x}%`, top: `${b.y}%`, "--depth": 14 + i * 2 })}
          >
            <div
              className="bokeh rounded-full blur-2xl"
              style={vars({
                width: b.s,
                height: b.s,
                marginLeft: -b.s / 2,
                marginTop: -b.s / 2,
                background: `radial-gradient(circle, rgba(${b.c},${b.o * 2.4}), rgba(${b.c},0) 70%)`,
                "--dur": `${b.d}s`,
                "--delay": `${-i * 1.7}s`,
              })}
            />
          </div>
        ))}

        {/* far hills with village lights */}
        <div className="parallax absolute inset-x-[-4%] bottom-[16%] h-[22%]" style={vars({ "--depth": 8 })}>
          <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path
              d="M0 120 C120 70 220 95 330 80 C450 62 520 110 640 92 C760 74 860 60 1000 96 L1000 200 L0 200 Z"
              fill="#0c1c37"
              opacity="0.9"
            />
          </svg>
          <div className="absolute inset-x-0 top-[48%] h-[20%]">
            {WINDOWS.map((wnd, i) => (
              <span
                key={i}
                className="light-glow absolute h-[3px] w-[3px] rounded-[1px] bg-[#ffd27a]"
                style={vars({
                  left: `${wnd.x}%`,
                  top: `${wnd.y * 100}%`,
                  boxShadow: "0 0 8px 2px rgba(255,200,110,0.55)",
                  "--dur": `${wnd.d}s`,
                  "--delay": `${wnd.dl}s`,
                })}
              />
            ))}
          </div>
        </div>
        {/* near pine ridge */}
        <div className="parallax absolute inset-x-[-6%] bottom-0 h-[24%]" style={vars({ "--depth": 16 })}>
          <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path
              d="M0 90 L30 60 L45 80 L70 40 L95 82 L120 55 L140 78 L170 30 L200 80 L230 62 L250 85 L290 50 L320 88 L360 70 L400 92 L440 75 L480 95 L520 78 L560 96 L600 70 L630 90 L660 45 L690 84 L720 60 L745 82 L780 35 L810 80 L840 58 L870 86 L900 50 L930 82 L960 64 L1000 88 L1000 200 L0 200 Z"
              fill="#061611"
            />
            <path d="M0 150 C200 120 400 140 600 128 C780 118 900 130 1000 124 L1000 200 L0 200 Z" fill="#0f1d33" />
          </svg>
        </div>
      </div>
      <Particles />
    </>
  );
}
