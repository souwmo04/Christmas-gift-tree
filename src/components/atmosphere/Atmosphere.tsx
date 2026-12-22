"use client";

import { useEffect } from "react";
import { Particles } from "./Particles";

/**
 * A quiet, wintry-daylight backdrop: warm paper, a soft light pool,
 * fine grain and a gentle snowfall. Pointer position nudges the
 * `.parallax` layers (their `data-depth` sets how far).
 */
export function Atmosphere() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        // move each parallax layer directly: a CSS variable would restyle everything inside it
        const x = ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3);
        const y = ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3);
        document.querySelectorAll<HTMLElement>(".parallax").forEach((el) => {
          const depth = Number(el.dataset.depth ?? 10);
          el.style.transform = `translate3d(${(+x * depth).toFixed(2)}px, ${(+y * depth).toFixed(2)}px, 0)`;
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#f6f3ec_0%,#f1ece3_55%,#e9e2d5_100%)]" />
        <div className="absolute -right-[10%] top-[-15%] h-[110vh] w-[80vw] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.9),rgba(255,255,255,0))]" />
        <div className="absolute inset-x-0 bottom-0 h-[30vh] bg-[linear-gradient(180deg,transparent,rgba(214,203,186,0.35))]" />
        <div className="grain absolute inset-0 opacity-70" />
      </div>
      <Particles />
    </>
  );
}
