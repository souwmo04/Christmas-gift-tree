"use client";

import { motion, type TargetAndTransition, type Transition } from "framer-motion";
import { useId } from "react";
import { RIBBONS, WRAPS, shade, type GiftLook } from "@/lib/gift-styles";

/**
 * A parametric, pseudo-3D gift box drawn in SVG.
 * Local coordinates: the footprint's bottom-centre sits at (0, 0) and the
 * gift extends upwards (negative y). Use `giftBounds(shape)` to frame it.
 */

interface BoxDims {
  w: number;
  h: number;
  dx: number;
  dy: number;
}

const BOX: Record<"cube" | "tall" | "wide", BoxDims> = {
  cube: { w: 96, h: 86, dx: 30, dy: 22 },
  tall: { w: 70, h: 124, dx: 24, dy: 18 },
  wide: { w: 132, h: 60, dx: 34, dy: 24 },
};

const ROUND = { rx: 52, ry: 15, h: 80, lid: 20 };

export function giftBounds(shape: GiftLook["shape"]) {
  if (shape === "round") return { width: ROUND.rx * 2 + 16, height: ROUND.h + ROUND.lid + ROUND.ry + 44 };
  const b = BOX[shape];
  return { width: b.w + b.dx + 16, height: b.h + b.dy + 44 };
}

const pts = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function starPath(x: number, y: number, r: number) {
  return `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`;
}

function heartPath(x: number, y: number, s: number) {
  return `M${x} ${y + s * 0.9} C${x - s * 1.6} ${y - s * 0.1} ${x - s * 0.9} ${y - s * 1.3} ${x} ${y - s * 0.45} C${x + s * 0.9} ${y - s * 1.3} ${x + s * 1.6} ${y - s * 0.1} ${x} ${y + s * 0.9} Z`;
}

function PatternDefs({ id, look }: { id: string; look: GiftLook }) {
  const ink = WRAPS[look.wrap].ink;
  const base = WRAPS[look.wrap].base;
  const accent = RIBBONS[look.ribbon].base;
  switch (look.pattern) {
    case "stripes":
      return (
        <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="4.5" height="12" fill={ink} opacity="0.55" />
        </pattern>
      );
    case "dots":
      return (
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="2.1" fill={ink} opacity="0.8" />
          <circle cx="10.5" cy="10.5" r="2.1" fill={ink} opacity="0.8" />
        </pattern>
      );
    case "stars":
      return (
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <path fill={ink} opacity="0.9" d={starPath(6, 6, 3.4)} />
          <path fill={ink} opacity="0.9" d={starPath(18, 17, 2.6)} />
        </pattern>
      );
    case "plaid":
      return (
        <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse">
          <rect x="0" y="8" width="26" height="9" fill={shade(base, -0.35)} opacity="0.55" />
          <rect x="8" y="0" width="9" height="26" fill={shade(base, -0.35)} opacity="0.45" />
          <rect x="0" y="11.5" width="26" height="1.6" fill={ink} opacity="0.75" />
          <rect x="11.5" y="0" width="1.6" height="26" fill={ink} opacity="0.7" />
          <rect x="0" y="22" width="26" height="1" fill={accent} opacity="0.7" />
          <rect x="22" y="0" width="1" height="26" fill={accent} opacity="0.7" />
        </pattern>
      );
    case "gingham":
      return (
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="8" height="16" fill={ink} opacity="0.32" />
          <rect width="16" height="8" fill={ink} opacity="0.32" />
        </pattern>
      );
    case "zigzag":
      return (
        <pattern id={id} width="18" height="13" patternUnits="userSpaceOnUse">
          <path d="M-1 9 L4.5 3 L9 9 L13.5 3 L19 9" fill="none" stroke={ink} strokeWidth="2.4" strokeLinejoin="round" opacity="0.8" />
        </pattern>
      );
    case "snowflakes":
      return (
        <pattern id={id} width="30" height="30" patternUnits="userSpaceOnUse">
          {[
            [8, 8, 4.6],
            [23, 22, 3.4],
          ].map(([x, y, r], i) => (
            <g key={i} stroke={ink} strokeWidth="1.15" strokeLinecap="round" opacity="0.9">
              {[0, 60, 120].map((deg) => {
                const a = (deg * Math.PI) / 180;
                const dx = Math.cos(a) * r;
                const dy = Math.sin(a) * r;
                return <line key={deg} x1={x - dx} y1={y - dy} x2={x + dx} y2={y + dy} />;
              })}
            </g>
          ))}
          <circle cx="23" cy="6" r="1" fill={ink} opacity="0.7" />
          <circle cx="6" cy="24" r="1" fill={ink} opacity="0.7" />
        </pattern>
      );
    case "hearts":
      return (
        <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d={heartPath(6, 6, 3.2)} fill={ink} opacity="0.85" />
          <path d={heartPath(17, 17, 2.6)} fill={ink} opacity="0.7" />
        </pattern>
      );
    case "confetti":
      return (
        <pattern id={id} width="34" height="34" patternUnits="userSpaceOnUse">
          <rect x="3" y="4" width="6" height="2.2" rx="1" fill={ink} transform="rotate(25 6 5)" />
          <circle cx="22" cy="7" r="1.9" fill={accent} />
          <rect x="15" y="20" width="6" height="2.2" rx="1" fill={accent} transform="rotate(-35 18 21)" />
          <circle cx="7" cy="25" r="1.6" fill={ink} opacity="0.85" />
          <rect x="26" y="27" width="5" height="2" rx="1" fill={ink} opacity="0.85" transform="rotate(60 28 28)" />
          <circle cx="29" cy="16" r="1.2" fill="#ffffff" opacity="0.8" />
        </pattern>
      );
    default:
      return null;
  }
}

function Bow({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  const dark = shade(color, -0.32);
  const light = shade(color, 0.35);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* tails */}
      <path d="M-3 2 L-16 20 L-10 19 L-7 24 L2 4 Z" fill={dark} />
      <path d="M3 2 L15 21 L9 20 L7 25 L-2 4 Z" fill={shade(color, -0.18)} />
      {/* loops */}
      <path d="M0 0 C-8 -20 -34 -24 -32 -8 C-31 2 -12 4 0 0 Z" fill={color} />
      <path d="M0 0 C-10 -12 -24 -14 -25 -8 C-24 -3 -12 -1 0 0 Z" fill={dark} opacity="0.55" />
      <path d="M0 0 C8 -20 34 -24 32 -8 C31 2 12 4 0 0 Z" fill={color} />
      <path d="M0 0 C10 -12 24 -14 25 -8 C24 -3 12 -1 0 0 Z" fill={dark} opacity="0.55" />
      <path d="M-26 -14 C-20 -20 -12 -18 -8 -12" stroke={light} strokeWidth="1.6" fill="none" opacity="0.8" />
      <path d="M26 -14 C20 -20 12 -18 8 -12" stroke={light} strokeWidth="1.6" fill="none" opacity="0.6" />
      {/* knot */}
      <ellipse cx="0" cy="-1" rx="6.5" ry="5.5" fill={color} />
      <ellipse cx="-1.5" cy="-2.5" rx="2.8" ry="1.8" fill={light} opacity="0.7" />
    </g>
  );
}

export interface GiftArtProps {
  look: GiftLook;
  /** framer-motion animation applied to the lid + bow */
  lidAnimate?: TargetAndTransition;
  lidTransition?: Transition;
  /** show a soft shadow on the ground */
  glow?: boolean;
  /** show the golden light inside (visible once the lid lifts) */
  inner?: boolean;
}

export function GiftArt({ look, lidAnimate, lidTransition, glow = true, inner = false }: GiftArtProps) {
  const rawId = useId();
  const uid = `g${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const wrap = WRAPS[look.wrap].base;
  const ribbon = RIBBONS[look.ribbon].base;
  const patternId = `${uid}-pat`;
  const hasPattern = look.pattern !== "plain";
  const patFill = `url(#${patternId})`;

  const defs = (
    <defs>
      <PatternDefs id={patternId} look={look} />
      <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.18" />
      </linearGradient>
      <radialGradient id={`${uid}-inner`} cx="0.5" cy="0.5" r="0.6">
        <stop offset="0" stopColor="#fffbe8" />
        <stop offset="0.6" stopColor="#ffd47a" />
        <stop offset="1" stopColor="#c98a2c" />
      </radialGradient>
      <linearGradient id={`${uid}-cyl`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.35" />
        <stop offset="0.3" stopColor="#fff" stopOpacity="0.14" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.42" />
      </linearGradient>
    </defs>
  );

  if (look.shape === "round") {
    const { rx, ry, h, lid } = ROUND;
    const body = `M${-rx} ${-h} L${-rx} 0 A${rx} ${ry} 0 0 0 ${rx} 0 L${rx} ${-h} A${rx} ${ry} 0 0 1 ${-rx} ${-h} Z`;
    const lrx = rx + 4;
    const lidTop = -h - lid;
    const lidBand = `M${-lrx} ${lidTop} L${-lrx} ${-h + 4} A${lrx} ${ry} 0 0 0 ${lrx} ${-h + 4} L${lrx} ${lidTop} A${lrx} ${ry} 0 0 1 ${-lrx} ${lidTop} Z`;
    const rw = 13;
    return (
      <g>
        {defs}
        {glow && <ellipse cx="0" cy="4" rx={rx * 1.35} ry="16" fill="url(#gift-shadow)" />}
        <ellipse cx="0" cy="3" rx={rx * 0.95} ry={ry * 0.75} fill="#2a1d12" opacity="0.32" />
        <path d={body} fill={wrap} />
        {hasPattern && <path d={body} fill={patFill} />}
        <path d={body} fill={`url(#${uid}-cyl)`} />
        <path d={`M${-rw / 2} ${-h} L${rw / 2} ${-h} L${rw / 2} ${ry - 1} L${-rw / 2} ${ry - 1} Z`} fill={ribbon} />
        <path d={`M${-rw / 2} ${-h} L${rw / 2} ${-h} L${rw / 2} ${ry - 1} L${-rw / 2} ${ry - 1} Z`} fill={`url(#${uid}-cyl)`} opacity="0.6" />
        {inner && <ellipse cx="0" cy={-h} rx={rx - 2} ry={ry - 2} fill={`url(#${uid}-inner)`} />}
        <motion.g animate={lidAnimate} transition={lidTransition}>
          <path d={lidBand} fill={shade(wrap, 0.06)} />
          {hasPattern && <path d={lidBand} fill={patFill} />}
          <path d={lidBand} fill={`url(#${uid}-cyl)`} />
          <ellipse cx="0" cy={lidTop} rx={lrx} ry={ry} fill={shade(wrap, 0.22)} />
          {hasPattern && <ellipse cx="0" cy={lidTop} rx={lrx} ry={ry} fill={patFill} opacity="0.8" />}
          <ellipse cx="0" cy={lidTop} rx={lrx} ry={ry} fill={`url(#${uid}-sheen)`} />
          <rect x={-rw / 2} y={lidTop} width={rw} height={lid + 4 + ry * 0.9} fill={ribbon} />
          <path d={`M${-lrx + 2} ${lidTop - 3} L${lrx - 2} ${lidTop - 3} L${lrx - 2} ${lidTop + 3} L${-lrx + 2} ${lidTop + 3} Z`} fill={shade(ribbon, 0.15)} />
          <path d={`M${-rw / 2} ${lidTop - ry + 1} L${rw / 2} ${lidTop - ry + 1} L${rw / 2} ${lidTop + ry - 1} L${-rw / 2} ${lidTop + ry - 1} Z`} fill={shade(ribbon, 0.25)} />
          <Bow x={0} y={lidTop} scale={1} color={ribbon} />
        </motion.g>
      </g>
    );
  }

  const { w, h, dx, dy } = BOX[look.shape];
  const x0 = -(w + dx) / 2;
  const x1 = x0 + w;
  const top = -h;
  const rw = Math.max(11, w * 0.13);
  const cxF = x0 + w / 2;
  const lidH = Math.min(18, h * 0.2);
  const ov = 3; // lid overhang

  // faces
  const front = pts([[x0, top], [x1, top], [x1, 0], [x0, 0]]);
  const right = pts([[x1, top], [x1 + dx, top - dy], [x1 + dx, -dy], [x1, 0]]);
  const topFace = pts([[x0, top], [x1, top], [x1 + dx, top - dy], [x0 + dx, top - dy]]);

  // ribbon on the body
  const t1 = 0.5 - rw / (2 * dx) / 1.6;
  const t2 = 0.5 + rw / (2 * dx) / 1.6;
  const frontBand = pts([[cxF - rw / 2, top], [cxF + rw / 2, top], [cxF + rw / 2, 0], [cxF - rw / 2, 0]]);
  const rightBand = pts([
    [x1 + dx * t1, -dy * t1 - h],
    [x1 + dx * t2, -dy * t2 - h],
    [x1 + dx * t2, -dy * t2],
    [x1 + dx * t1, -dy * t1],
  ]);

  // lid (slightly larger, overlapping the top of the body)
  const lt = top - 2;
  const lb = top + lidH;
  const lidFront = pts([[x0 - ov, lt], [x1 + ov, lt], [x1 + ov, lb], [x0 - ov, lb]]);
  const lidRight = pts([[x1 + ov, lt], [x1 + ov + dx, lt - dy], [x1 + ov + dx, lb - dy], [x1 + ov, lb]]);
  const lidTop = pts([[x0 - ov, lt], [x1 + ov, lt], [x1 + ov + dx, lt - dy], [x0 - ov + dx, lt - dy]]);
  const lidFrontBand = pts([[cxF - rw / 2, lt], [cxF + rw / 2, lt], [cxF + rw / 2, lb], [cxF - rw / 2, lb]]);
  const lidRightBand = pts([
    [x1 + ov + dx * t1, lt - dy * t1],
    [x1 + ov + dx * t2, lt - dy * t2],
    [x1 + ov + dx * t2, lb - dy * t2],
    [x1 + ov + dx * t1, lb - dy * t1],
  ]);
  // ribbon crossing on the top face
  const topBandA = pts([
    [cxF - rw / 2, lt],
    [cxF + rw / 2, lt],
    [cxF + rw / 2 + dx, lt - dy],
    [cxF - rw / 2 + dx, lt - dy],
  ]);
  const topBandB = pts([
    [x0 - ov + dx * t1, lt - dy * t1],
    [x1 + ov + dx * t1, lt - dy * t1],
    [x1 + ov + dx * t2, lt - dy * t2],
    [x0 - ov + dx * t2, lt - dy * t2],
  ]);
  const bowX = cxF + dx / 2;
  const bowY = lt - dy / 2;
  const bowScale = Math.min(1.05, Math.max(0.8, w / 100));

  return (
    <g>
      {defs}
      {glow && <ellipse cx={dx / 3} cy="2" rx={(w + dx) * 0.72} ry="15" fill="url(#gift-shadow)" />}
      <ellipse cx={dx / 3} cy="1" rx={(w + dx) * 0.52} ry="7" fill="#2a1d12" opacity="0.34" />

      {/* body */}
      <polygon points={front} fill={wrap} />
      {hasPattern && <polygon points={front} fill={patFill} />}
      <polygon points={front} fill={`url(#${uid}-sheen)`} />
      <polygon points={right} fill={shade(wrap, -0.28)} />
      {hasPattern && <polygon points={right} fill={patFill} opacity="0.7" />}
      <polygon points={right} fill="#000" opacity="0.12" />
      <polygon points={frontBand} fill={ribbon} />
      <polygon points={frontBand} fill={`url(#${uid}-sheen)`} />
      <polygon points={rightBand} fill={shade(ribbon, -0.3)} />
      {inner && <polygon points={topFace} fill={`url(#${uid}-inner)`} />}

      {/* lid */}
      <motion.g animate={lidAnimate} transition={lidTransition}>
        <polygon points={lidFront} fill={shade(wrap, 0.05)} />
        {hasPattern && <polygon points={lidFront} fill={patFill} />}
        <polygon points={lidFront} fill="#000" opacity="0.08" />
        <polygon points={lidRight} fill={shade(wrap, -0.32)} />
        {hasPattern && <polygon points={lidRight} fill={patFill} opacity="0.6" />}
        <polygon points={lidTop} fill={shade(wrap, 0.2)} />
        {hasPattern && <polygon points={lidTop} fill={patFill} opacity="0.85" />}
        <polygon points={lidTop} fill={`url(#${uid}-sheen)`} />
        <polygon points={lidFrontBand} fill={shade(ribbon, -0.05)} />
        <polygon points={lidRightBand} fill={shade(ribbon, -0.35)} />
        <polygon points={topBandA} fill={shade(ribbon, 0.18)} />
        <polygon points={topBandB} fill={shade(ribbon, 0.1)} />
        <line x1={x0 - ov} y1={lb} x2={x1 + ov} y2={lb} stroke="#000" strokeOpacity="0.25" strokeWidth="1.2" />
        <Bow x={bowX} y={bowY} scale={bowScale} color={ribbon} />
      </motion.g>
    </g>
  );
}

/** Standalone SVG wrapper that frames a gift nicely. */
export function GiftIcon({
  look,
  className,
  glow = false,
  ...rest
}: { look: GiftLook; className?: string } & Omit<GiftArtProps, "look">) {
  return (
    <svg viewBox="-110 -190 220 210" className={className} aria-hidden>
      <defs>
        <radialGradient id="gift-shadow">
          <stop offset="0" stopColor="#2a1d12" stopOpacity="0.4" />
          <stop offset="1" stopColor="#2a1d12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <GiftArt look={look} glow={glow} {...rest} />
    </svg>
  );
}

/** A flat square of wrapping paper — used to preview patterns at small sizes. */
export function PatternSwatch({ look, className }: { look: GiftLook; className?: string }) {
  const rawId = useId();
  const id = `p${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 48 48" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <PatternDefs id={id} look={look} />
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" fill={WRAPS[look.wrap].base} />
      {look.pattern !== "plain" && <rect width="48" height="48" fill={`url(#${id})`} />}
      <rect width="48" height="48" fill={`url(#${id}-sheen)`} />
    </svg>
  );
}
