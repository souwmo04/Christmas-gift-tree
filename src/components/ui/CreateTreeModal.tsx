"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { StaticTree } from "@/components/scene/TreeScene";
import { TreeLights } from "@/components/scene/TreeLights";
import { LIMITS } from "@/lib/config";
import { getMyTrees, saveOwnerKey, type MyTree } from "@/lib/owner-key";
import {
  DEFAULT_DECOR,
  LIGHTS,
  ORNAMENTS,
  SKIRTS,
  STARS,
  TREE_COLORS,
  decorKey,
  type OrnamentsKey,
  type TreeDecor,
} from "@/lib/tree-decor";
import { CloseButton, Modal } from "./Modal";

type Tab = "tree" | "lights" | "ornaments" | "star" | "skirt";
const TABS: { key: Tab; label: string }[] = [
  { key: "tree", label: "Tree" },
  { key: "lights", label: "Lights" },
  { key: "ornaments", label: "Ornaments" },
  { key: "star", label: "Star" },
  { key: "skirt", label: "Skirt" },
];

const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];
const randomDecor = (): TreeDecor => ({
  tree: pick(Object.keys(TREE_COLORS) as TreeDecor["tree"][]),
  lights: pick(Object.keys(LIGHTS) as TreeDecor["lights"][]),
  ornaments: pick(Object.keys(ORNAMENTS) as OrnamentsKey[]),
  star: pick(Object.keys(STARS) as TreeDecor["star"][]),
  skirt: pick(Object.keys(SKIRTS) as TreeDecor["skirt"][]),
  snow: Math.random() < 0.7,
});

/** Swatch backgrounds for each option. */
const conic = (colors: readonly string[]) =>
  `conic-gradient(${colors.map((c, i) => `${c} ${(i / colors.length) * 100}% ${((i + 1) / colors.length) * 100}%`).join(", ")})`;

export function CreateTreeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [mode, setMode] = useState<"new" | "mine">("new");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [decor, setDecor] = useState<TreeDecor>(DEFAULT_DECOR);
  const [step, setStep] = useState<"decorate" | "name">("decorate");
  const [tab, setTab] = useState<Tab>("tree");
  const [privateGifts, setPrivateGifts] = useState(true);
  const openedAt = useRef(0);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    openedAt.current = Date.now();
    /* eslint-disable react-hooks/set-state-in-effect -- reset on open */
    setError(null);
    setStep("decorate");
    setTab("tree");
    setMode("new");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [open]);

  useEffect(() => {
    if (step !== "name") return;
    const t = setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 80);
    return () => clearTimeout(t);
  }, [step]);

  const set = <K extends keyof TreeDecor>(k: K, v: TreeDecor[K]) => setDecor((d) => ({ ...d, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === "decorate") {
      setStep("name");
      return;
    }
    if (busy) return;
    if (!name.trim()) {
      setError("Please tell us your name.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/trees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerName: name, decor, privateGifts, website, elapsedMs: Date.now() - openedAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.fields?.ownerName || data.error || "Something went wrong. Please try again.");
        setBusy(false);
        return;
      }
      if (data.ownerKey) saveOwnerKey(data.tree.id, data.ownerKey, data.tree.name);
      router.push(`/tree/${data.tree.id}?welcome=1`);
    } catch {
      setError("You seem to be offline. Please try again.");
      setBusy(false);
    }
  }

  const p = `pv-${decorKey(decor)}`;

  return (
    <Modal open={open} onClose={onClose} label="Plant your own tree" className="max-w-[520px]">
      <div className="relative p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div role="tablist" aria-label="Plant or find a tree" className="flex rounded-full bg-paper-200/70 p-1 text-sm">
            {(
              [
                ["new", "New tree"],
                ["mine", "My tree"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={mode === k}
                onClick={() => {
                  setMode(k);
                  setError(null);
                }}
                className={`relative rounded-full px-4 py-1.5 transition ${mode === k ? "text-paper-50" : "text-ink-soft hover:text-ink"}`}
              >
                {mode === k && <motion.span layoutId="plant-mode" className="absolute inset-0 rounded-full bg-ink" />}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
          <CloseButton onClick={onClose} />
        </div>

        {mode === "mine" ? (
          <FindMyTree onDone={onClose} />
        ) : (
      <form onSubmit={submit} noValidate className="relative">
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] uppercase tracking-[0.2em] text-ink-mute">Step {step === "decorate" ? 1 : 2} of 2 · your own little magic</p>
            <h2 className="mt-1.5 font-display text-[2.1rem] font-light leading-tight">
              {step === "decorate" ? (
                <>
                  Decorate your <span className="italic">tree</span>
                </>
              ) : (
                <>
                  Give it a <span className="italic">name</span>
                </>
              )}
            </h2>
          </div>
        </div>

        {/* live preview, kept across both steps */}
        <div className="relative mt-5 flex items-center justify-center overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_50%_35%,#ffffff,#ece6da)]">
          <div className={`relative aspect-[800/960] transition-[height] duration-500 ${step === "decorate" ? "h-64 sm:h-72" : "h-40"}`}>
            <StaticTree decor={decor} p={p} />
            <TreeLights decor={decor} p={p} />
          </div>
          {step === "decorate" && (
            <button
              type="button"
              onClick={() => setDecor(randomDecor())}
              className="absolute right-3 top-3 rounded-full bg-white/85 px-3 py-1.5 text-xs text-ink shadow-sm ring-1 ring-ink/5 transition hover:bg-white"
            >
              Surprise me
            </button>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {step === "decorate" ? (
            <motion.div
              key="decorate"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mt-5 flex items-end justify-between gap-3 border-b border-ink/10">
                <div role="tablist" aria-label="Decorate your tree" className="rail flex gap-4 overflow-x-auto">
                  {TABS.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-selected={tab === t.key}
                      onClick={() => setTab(t.key)}
                      className={`relative -mb-px shrink-0 pb-2.5 text-sm transition ${tab === t.key ? "text-ink" : "text-ink-mute hover:text-ink-soft"}`}
                    >
                      {t.label}
                      {tab === t.key && <motion.span layoutId="decor-tab" className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-ink" />}
                    </button>
                  ))}
                </div>
                <label className="mb-2 flex shrink-0 cursor-pointer items-center gap-2 text-sm text-ink-soft">
                  Snow
                  <input
                    type="checkbox"
                    role="switch"
                    checked={decor.snow}
                    onChange={(e) => set("snow", e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className="relative h-5 w-9 rounded-full bg-ink/15 transition peer-checked:bg-fir peer-focus-visible:ring-2 peer-focus-visible:ring-ink after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-4"
                  />
                </label>
              </div>

              <div role="tabpanel" className="rail -mx-6 mt-4 flex min-h-[76px] items-start gap-2.5 overflow-x-auto px-6 pb-1 sm:-mx-8 sm:px-8">
                {tab === "tree" &&
                  (Object.keys(TREE_COLORS) as TreeDecor["tree"][]).map((k) => (
                    <Swatch key={k} label={TREE_COLORS[k].label} active={decor.tree === k} onClick={() => set("tree", k)}
                      bg={`linear-gradient(90deg, ${TREE_COLORS[k].body.join(", ")})`} />
                  ))}
                {tab === "lights" &&
                  (Object.keys(LIGHTS) as TreeDecor["lights"][]).map((k) => (
                    <Swatch key={k} label={LIGHTS[k].label} active={decor.lights === k} onClick={() => set("lights", k)} bg={conic(LIGHTS[k].colors)} />
                  ))}
                {tab === "ornaments" &&
                  (Object.keys(ORNAMENTS) as OrnamentsKey[]).map((k) => (
                    <Swatch key={k} label={ORNAMENTS[k].label} active={decor.ornaments === k} onClick={() => set("ornaments", k)}
                      bg={conic(ORNAMENTS[k].colors.map((c) => c[1]))} />
                  ))}
                {tab === "star" &&
                  (Object.keys(STARS) as TreeDecor["star"][]).map((k) => (
                    <Swatch key={k} label={STARS[k].label} active={decor.star === k} onClick={() => set("star", k)}
                      bg={`linear-gradient(135deg, ${STARS[k].light[0]}, ${STARS[k].light[1]} 50%, ${STARS[k].dark[1]})`} />
                  ))}
                {tab === "skirt" &&
                  (Object.keys(SKIRTS) as TreeDecor["skirt"][]).map((k) => (
                    <Swatch key={k} label={SKIRTS[k].label} active={decor.skirt === k} onClick={() => set("skirt", k)}
                      bg={`radial-gradient(circle at 40% 35%, ${SKIRTS[k].colors.join(", ")})`} />
                  ))}
              </div>

              <button type="submit" className="btn-ink mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-[15px] font-medium">
                Next: name your tree <span aria-hidden>→</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="name"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
                You&apos;ll get a tree with its own link. Share it, and the people you love can leave gifts beneath it.
              </p>
              <label className="mt-5 block">
                <span className="block text-[12px] uppercase tracking-[0.16em] text-ink-mute">Your name</span>
                <input
                  ref={nameRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={LIMITS.treeOwner}
                  placeholder="e.g. Maya"
                  autoComplete="given-name"
                  className="field"
                  aria-invalid={!!error}
                />
                {name.trim() && (
                  <span className="mt-2 block text-xs text-ink-mute">
                    It will be called <em className="font-display text-sm text-ink">{name.trim()}&apos;s Christmas Tree</em>
                  </span>
                )}
              </label>
              <label className="mt-6 flex cursor-pointer items-start justify-between gap-4 rounded-2xl bg-paper-200/60 p-4">
                <span>
                  <span className="block text-sm font-medium text-ink">Only I can open the gifts</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-mute">
                    {privateGifts
                      ? "Friends can visit and leave gifts, but they stay wrapped for everyone except you."
                      : "Anyone with the link can open every gift."}
                  </span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={privateGifts}
                  onChange={(e) => setPrivateGifts(e.target.checked)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-ink/15 transition peer-checked:bg-fir peer-focus-visible:ring-2 peer-focus-visible:ring-ink after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-4"
                />
              </label>
              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
              {error && (
                <p role="alert" className="mt-3 text-sm text-berry">
                  {error}
                </p>
              )}
              <div className="mt-7 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep("decorate")}
                  className="shrink-0 rounded-full px-2 py-2 text-sm text-ink-soft transition hover:text-ink"
                >
                  ← Back
                </button>
                <button type="submit" disabled={busy} className="btn-ink flex-1 rounded-full px-6 py-4 text-[15px] font-medium">
                  {busy ? "Planting…" : "Plant my tree"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
        )}
      </div>
    </Modal>
  );
}

function Swatch({ label, bg, active, onClick }: { label: string; bg: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} title={label} className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5">
      <span
        className={`block h-11 w-11 rounded-full transition duration-300 ${
          active ? "ring-2 ring-ink ring-offset-2 ring-offset-paper-50" : "ring-1 ring-ink/10 group-hover:scale-105"
        }`}
        style={{ background: bg }}
      />
      <span className={`w-full truncate text-center text-[11px] ${active ? "text-ink" : "text-ink-mute"}`}>{label}</span>
    </button>
  );
}

/** "My tree": type your tree key (or pick a tree this browser remembers). */
function FindMyTree({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<MyTree[]>([]);

  useEffect(() => {
    setMine(getMyTrees()); // eslint-disable-line react-hooks/set-state-in-effect -- browser-only data
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!key.trim()) {
      setError("Please type your tree key.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/trees/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setBusy(false);
        return;
      }
      saveOwnerKey(data.tree.id, data.key, data.tree.name);
      onDone();
      router.push(`/tree/${data.tree.id}`);
    } catch {
      setError("You seem to be offline. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="mt-5">
      <h2 className="font-display text-[2.1rem] font-light leading-tight">
        Find your <span className="italic">tree</span>
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        Type the tree key you got when you planted your tree. It works on any phone or computer.
      </p>

      <form onSubmit={submit} noValidate className="mt-5">
        <label className="block">
          <span className="block text-[12px] uppercase tracking-[0.16em] text-ink-mute">Your tree key</span>
          <input
            data-autofocus
            value={key}
            onChange={(e) => setKey(e.target.value)}
            maxLength={120}
            placeholder="e.g. ABCD234XYZ-K7QM-X2PA-9RTF"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="field font-mono tracking-wider uppercase placeholder:normal-case placeholder:tracking-normal"
            aria-invalid={!!error}
          />
        </label>
        {error && (
          <p role="alert" className="mt-3 text-sm text-berry">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn-ink mt-6 w-full rounded-full px-6 py-4 text-[15px] font-medium">
          {busy ? "Finding your tree…" : "Go to my tree"}
        </button>
      </form>

      {mine.length > 0 && (
        <div className="mt-7 border-t border-ink/10 pt-5">
          <p className="text-[12px] uppercase tracking-[0.16em] text-ink-mute">Remembered on this device</p>
          <ul className="mt-3 space-y-2">
            {mine.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => {
                    onDone();
                    router.push(`/tree/${t.id}`);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl bg-paper-200/60 px-4 py-3 text-left text-sm text-ink transition hover:bg-paper-200"
                >
                  <span className="font-display text-base italic">{t.name}</span>
                  <span aria-hidden className="text-ink-mute">→</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
