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

function PatternDefs({ id, look }: { id: string; look: GiftLook }) {
  const ink = WRAPS[look.wrap].ink;
  switch (look.pattern) {
    case "stripes":
      return (
        <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="4.5" height="12" fill={ink} opacity="0.5" />
        </pattern>
      );
    case "dots":
      return (
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="2.1" fill={ink} opacity="0.75" />
          <circle cx="10.5" cy="10.5" r="2.1" fill={ink} opacity="0.75" />
        </pattern>
      );
    case "stars":
      return (
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          {[
            [6, 6, 3.4],
            [18, 17, 2.6],
          ].map(([x, y, r], i) => (
            <path
              key={i}
              fill={ink}
              opacity="0.85"
              d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`}
            />
          ))}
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
  /** show the warm glow on the ground */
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
        {glow && <ellipse cx="0" cy="2" rx={rx * 1.5} ry="22" fill="url(#gift-glow)" />}
        <ellipse cx="0" cy="3" rx={rx * 0.95} ry={ry * 0.75} fill="#000" opacity="0.4" />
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
      {glow && <ellipse cx={dx / 4} cy="0" rx={(w + dx) * 0.8} ry="24" fill="url(#gift-glow)" />}
      <ellipse cx={dx / 3} cy="1" rx={(w + dx) * 0.52} ry="8" fill="#000" opacity="0.42" />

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
        <radialGradient id="gift-glow">
          <stop offset="0" stopColor="#ffd88f" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd88f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <GiftArt look={look} glow={glow} {...rest} />
    </svg>
  );
}
