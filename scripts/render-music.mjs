// ════════════════════════════════════════════════════════════════
//  "Under the Glowing Branches" — an original music-box lullaby.
//
//  Composed and synthesised from scratch by this script (no samples,
//  no recordings), so the resulting audio is original work released
//  with this project (see public/audio/LICENSE.md).
//
//  Usage:  npm run music        (requires ffmpeg on PATH for the mp3)
//  Output: public/audio/christmas-lullaby.mp3  (seamlessly loopable)
// ════════════════════════════════════════════════════════════════
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "public", "audio");
const SR = 44100;
const BPM = 74;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;

// ── deterministic randomness ────────────────────────────────────
let seed = 0x5eed1225;
const rand = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const jitter = (amt) => (rand() * 2 - 1) * amt;

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ── harmony ─────────────────────────────────────────────────────
const CHORDS = {
  C: [60, 64, 67],
  Am: [57, 60, 64],
  F: [53, 57, 60],
  G: [55, 59, 62],
  Em: [52, 55, 59],
  Dm: [50, 53, 57],
  Fm: [53, 56, 60],
};

// ── score: [chord, melody[[midi, startBeat, beats]], options] ───
const A1 = [
  ["C", [[67, 0, 1], [72, 1, 1], [76, 2, 2]]],
  ["Am", [[76, 0, 1.5], [74, 1.5, 0.5], [72, 2, 2]]],
  ["F", [[69, 0, 1], [72, 1, 1], [77, 2, 2]]],
  ["G", [[74, 0, 2], [71, 2, 1], [67, 3, 1]]],
  ["C", [[72, 0, 1], [76, 1, 1], [79, 2, 2]]],
  ["Em", [[79, 0, 1.5], [77, 1.5, 0.5], [76, 2, 2]]],
  ["F", [[77, 0, 1], [76, 1, 1], [72, 2, 1], [69, 3, 1]]],
  ["G", [[74, 0, 3], [71, 3, 1]]],
];
const A2 = [
  ["C", [[72, 0, 1.5], [71, 1.5, 0.5], [72, 2, 1], [76, 3, 1]]],
  ["Am", [[81, 0, 2], [79, 2, 1], [76, 3, 1]]],
  ["F", [[77, 0, 1.5], [76, 1.5, 0.5], [77, 2, 1], [81, 3, 1]]],
  ["G", [[79, 0, 3], [74, 3, 1]]],
  ["C", [[76, 0, 1], [79, 1, 1], [84, 2, 2]]],
  ["Em", [[83, 0, 1.5], [79, 1.5, 0.5], [76, 2, 2]]],
  ["Dm", [[77, 0, 1], [76, 1, 1], [74, 2, 1], [77, 3, 1]]],
  ["G", [[74, 0, 2], [71, 2, 2]]],
];
const B1 = [
  ["Am", [[72, 0, 1], [76, 1, 1], [81, 2, 1.5], [79, 3.5, 0.5]]],
  ["F", [[77, 0, 2], [72, 2, 2]]],
  ["C", [[76, 0, 1], [74, 1, 1], [72, 2, 1], [67, 3, 1]]],
  ["G", [[71, 0, 1], [74, 1, 1], [79, 2, 2]]],
  ["Am", [[81, 0, 1.5], [79, 1.5, 0.5], [76, 2, 1], [72, 3, 1]]],
  ["F", [[77, 0, 1], [81, 1, 1], [84, 2, 2]]],
  ["Dm", [[81, 0, 1], [77, 1, 1], [74, 2, 1], [77, 3, 1]]],
  ["G", [[79, 0, 2.5], [74, 2.5, 0.5], [71, 3, 1]]],
];
const B2 = [
  ...B1.slice(0, 4),
  ["F", [[77, 0, 1], [76, 1, 1], [72, 2, 2]]],
  ["G", [[74, 0, 1], [79, 1, 1], [83, 2, 1], [81, 3, 1]]],
  ["C", [[84, 0, 4]]],
  ["C", [[79, 0, 2], [76, 2, 2]]],
];
const INTRO = [["C", []], ["Am", []], ["F", []], ["G", []]];
const OUTRO = [
  ["F", [[72, 0, 2], [69, 2, 2]]],
  ["Fm", [[72, 0, 2], [68, 2, 2]]],
  ["C", [[67, 0, 4]]],
  ["C", [[72, 0, 4]]],
];

const SECTIONS = [
  { bars: INTRO, gain: 0.75, arp: "slow", harmony: false },
  { bars: A1, gain: 0.85, arp: "slow", harmony: false },
  { bars: A2, gain: 0.95, arp: "eighths", harmony: false },
  { bars: B1, gain: 1.0, arp: "eighths", harmony: false },
  { bars: A1, gain: 1.04, arp: "eighths", harmony: true, run: true },
  { bars: B2, gain: 1.0, arp: "eighths", harmony: true },
  { bars: OUTRO, gain: 0.82, arp: "slow", harmony: false, fade: true },
];

const totalBars = SECTIONS.reduce((n, s) => n + s.bars.length, 0);
const LOOP_SECONDS = totalBars * BAR;
const TAIL_SECONDS = 9;
const N = Math.ceil((LOOP_SECONDS + TAIL_SECONDS) * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);

// ── fast sine ───────────────────────────────────────────────────
const TABLE_SIZE = 8192;
const SINE = new Float32Array(TABLE_SIZE + 1);
for (let i = 0; i <= TABLE_SIZE; i++) SINE[i] = Math.sin((i / TABLE_SIZE) * Math.PI * 2);
const sinPhase = (p) => SINE[((p % 1) * TABLE_SIZE) | 0];

function add(i, v, pan) {
  if (i < 0 || i >= N) return;
  const a = (pan + 1) * 0.25 * Math.PI; // equal-power
  L[i] += v * Math.cos(a);
  R[i] += v * Math.sin(a);
}

// ── instruments ─────────────────────────────────────────────────
function musicBox(time, midi, vel, pan = 0) {
  const f = mtof(midi);
  const dec = Math.min(2.4, Math.max(0.7, 1.7 * Math.pow(440 / f, 0.35)));
  const partials = [
    [1, 1.0, dec],
    [2, 0.3, dec * 0.42],
    [3.01, 0.11, dec * 0.27],
    [4.21, 0.07, dec * 0.14],
    [6.27, 0.035, 0.05],
  ];
  const len = Math.min(Math.floor(dec * 5.5 * SR), 7 * SR);
  const start = Math.floor(time * SR);
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const attack = t < 0.002 ? t / 0.002 : 1;
    let s = 0;
    for (const [mult, amp, d] of partials) {
      const pf = f * mult;
      if (pf > 16000) continue;
      s += amp * Math.exp(-t / d) * sinPhase(pf * t);
    }
    add(start + n, s * vel * attack * 0.22, pan);
  }
}

function pad(time, dur, midis, vel) {
  const start = Math.floor(time * SR);
  const atk = 1.4;
  const rel = 1.8;
  const len = Math.floor((dur + rel) * SR);
  const voices = [];
  for (const m of midis) {
    for (const [cents, pan] of [[-7, -0.55], [0, 0], [6, 0.55]]) {
      voices.push({ f: mtof(m) * Math.pow(2, cents / 1200), pan, ph: rand() });
    }
  }
  const harm = [1, 2, 3, 4, 5].map((h) => [h, 1 / Math.pow(h, 1.9)]);
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    let env = t < atk ? Math.sin((t / atk) * Math.PI * 0.5) : 1;
    if (t > dur) env *= Math.max(0, 1 - (t - dur) / rel);
    if (env <= 0) continue;
    const vib = 1 + 0.0012 * sinPhase(0.21 * t);
    for (const v of voices) {
      let s = 0;
      for (const [h, a] of harm) s += a * sinPhase(v.ph + v.f * h * vib * t);
      add(start + n, s * env * vel * 0.018, v.pan);
    }
  }
}

function bass(time, dur, midi, vel) {
  const f = mtof(midi);
  const start = Math.floor(time * SR);
  const len = Math.floor((dur + 1.2) * SR);
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    let env = Math.min(1, t / 0.08) * Math.exp(-t / 3.2);
    if (t > dur) env *= Math.max(0, 1 - (t - dur) / 1.2);
    const s = sinPhase(f * t) + 0.18 * sinPhase(2 * f * t);
    add(start + n, s * env * vel * 0.11, 0);
  }
}

// ── arrange ─────────────────────────────────────────────────────
const SCALE = [0, 2, 4, 5, 7, 9, 11];
function diatonicDown(midi, steps) {
  const pc = ((midi % 12) + 12) % 12;
  let idx = SCALE.indexOf(pc);
  if (idx < 0) return midi - 3; // chromatic note (Ab) — fall back to a minor third
  let oct = Math.floor(midi / 12);
  idx -= steps;
  while (idx < 0) {
    idx += 7;
    oct -= 1;
  }
  return oct * 12 + SCALE[idx];
}

const PENTA = [84, 86, 88, 91, 93, 96, 98, 100];
let bar = 0;
for (const section of SECTIONS) {
  section.bars.forEach(([chordName, melody], i) => {
    const t0 = bar * BAR;
    const chord = CHORDS[chordName];
    let g = section.gain;
    if (section.fade) g *= 1 - (i / section.bars.length) * 0.45;

    // pad + bass
    pad(t0, BAR, chord.map((m) => (m < 57 ? m + 12 : m)), g * 0.9);
    bass(t0, BAR * 0.95, chord[0] - 24 + (chord[0] < 55 ? 12 : 0), g);

    // music-box arpeggio
    const [r, third, fifth] = chord;
    if (section.arp === "eighths") {
      const pattern = [r - 12, fifth - 12, r, third, fifth, third, r, fifth - 12];
      pattern.forEach((m, k) => {
        const accent = k === 0 ? 1 : k === 4 ? 0.85 : 0.62;
        musicBox(t0 + k * (BEAT / 2) + jitter(0.006), m, g * 0.34 * accent * (1 + jitter(0.08)), -0.3 + (m - 48) / 60);
      });
    } else {
      [r - 12, fifth - 12, third, fifth - 12].forEach((m, k) => {
        musicBox(t0 + k * BEAT + jitter(0.006), m, g * 0.3 * (1 + jitter(0.08)), -0.25 + (m - 48) / 60);
      });
    }

    // melody
    for (const [m, b, d] of melody) {
      const vel = g * (b === 0 ? 0.95 : 0.8) * (1 + jitter(0.07)) * (d >= 2 ? 1.05 : 1);
      musicBox(t0 + b * BEAT + jitter(0.005), m, vel, 0.08);
      if (section.harmony && b % 1 === 0) {
        musicBox(t0 + b * BEAT + 0.012, diatonicDown(m, 2), vel * 0.42, -0.12);
      }
    }

    // a sparkling upward run into the reprise
    if (section.run && i === 0) {
      PENTA.forEach((m, k) => musicBox(t0 - BEAT + k * (BEAT / 8), m, 0.16 + k * 0.015, -0.5 + k * 0.14));
    }

    // magical sparkles
    if (rand() < 0.55) {
      const at = t0 + Math.floor(rand() * 8) * (BEAT / 2);
      musicBox(at, PENTA[Math.floor(rand() * PENTA.length)], 0.09 + rand() * 0.06, jitter(0.7));
    }
    bar++;
  });
}

// ── reverb (Freeverb-style) ─────────────────────────────────────
function reverb(input, spread) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => ({
    buf: new Float32Array(d + spread),
    idx: 0,
    store: 0,
  }));
  const allps = [556, 441, 341, 225].map((d) => ({ buf: new Float32Array(d + spread), idx: 0 }));
  const feedback = 0.86;
  const damp = 0.28;
  const out = new Float32Array(input.length);
  for (let n = 0; n < input.length; n++) {
    const x = input[n] * 0.015;
    let acc = 0;
    for (const c of combs) {
      const y = c.buf[c.idx];
      c.store = y * (1 - damp) + c.store * damp;
      c.buf[c.idx] = x + c.store * feedback;
      c.idx = (c.idx + 1) % c.buf.length;
      acc += y;
    }
    for (const a of allps) {
      const b = a.buf[a.idx];
      a.buf[a.idx] = acc + b * 0.5;
      a.idx = (a.idx + 1) % a.buf.length;
      acc = b - acc;
    }
    out[n] = acc;
  }
  return out;
}

console.log(`Rendering ${totalBars} bars, ${LOOP_SECONDS.toFixed(1)}s loop…`);
const mono = new Float32Array(N);
for (let n = 0; n < N; n++) mono[n] = (L[n] + R[n]) * 0.5;
const wetL = reverb(mono, 0);
const wetR = reverb(mono, 23);
const WET = 0.8;
const DRY = 0.82;
for (let n = 0; n < N; n++) {
  L[n] = L[n] * DRY + wetL[n] * WET;
  R[n] = R[n] * DRY + wetR[n] * WET;
}

// ── fold the tail onto the start → seamless loop ────────────────
const loopLen = Math.round(LOOP_SECONDS * SR);
for (let n = loopLen; n < N; n++) {
  L[n - loopLen] += L[n];
  R[n - loopLen] += R[n];
}

// ── gentle soft-clip + normalise ────────────────────────────────
let peak = 0;
for (let n = 0; n < loopLen; n++) peak = Math.max(peak, Math.abs(L[n]), Math.abs(R[n]));
const norm = 0.88 / peak;
const pcm = Buffer.alloc(loopLen * 4);
for (let n = 0; n < loopLen; n++) {
  const l = Math.tanh(L[n] * norm * 1.1) / Math.tanh(1.1);
  const r = Math.tanh(R[n] * norm * 1.1) / Math.tanh(1.1);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l)) * 32767), n * 4);
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r)) * 32767), n * 4 + 2);
}

function wavHeader(dataBytes) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + dataBytes, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 4, 28);
  h.writeUInt16LE(4, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(dataBytes, 40);
  return h;
}

mkdirSync(OUT_DIR, { recursive: true });
const wavPath = join(tmpdir(), "christmas-lullaby.wav");
writeFileSync(wavPath, Buffer.concat([wavHeader(pcm.length), pcm]));
const mp3Path = join(OUT_DIR, "christmas-lullaby.mp3");
execFileSync(
  "ffmpeg",
  ["-y", "-loglevel", "error", "-i", wavPath, "-c:a", "libmp3lame", "-b:a", "128k",
   "-metadata", "title=Under the Glowing Branches", "-metadata", "artist=Christmas Gift Tree (original)", mp3Path],
  { stdio: "inherit" },
);
rmSync(wavPath);
console.log(`Wrote ${mp3Path} (peak before normalise ${peak.toFixed(3)})`);
