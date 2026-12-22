"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { LIMITS } from "@/lib/config";
import {
  PATTERNS,
  PATTERN_KEYS,
  RIBBONS,
  RIBBON_KEYS,
  SHAPES,
  SHAPE_KEYS,
  WRAPS,
  WRAP_KEYS,
  randomLook,
  type GiftLook,
} from "@/lib/gift-styles";
import type { GiftSummary } from "@/lib/types";
import { CloseButton, Modal } from "@/components/ui/Modal";
import { GiftIcon, PatternSwatch } from "./GiftArt";

interface Props {
  open: boolean;
  treeId: string;
  treeName: string;
  onClose: () => void;
  onCreated: (gift: GiftSummary) => void;
}

const NAME_KEY = "gift-tree:sender";

export function LeaveGiftModal({ open, treeId, treeName, onClose, onCreated }: Props) {
  const [look, setLook] = useState<GiftLook>({ wrap: "crimson", ribbon: "gold", pattern: "stars", shape: "cube" });
  const [senderName, setSenderName] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [step, setStep] = useState<"wrap" | "write">("wrap");
  const [tab, setTab] = useState<Tab>("shape");
  const openedAt = useRef(0);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    openedAt.current = Date.now();
    /* eslint-disable react-hooks/set-state-in-effect -- reset the form each time it opens */
    setLook(randomLook());
    setStep("wrap");
    setTab("shape");
    setErrors({});
    setFormError(null);
    try {
      const saved = sessionStorage.getItem(NAME_KEY);
      if (saved) setSenderName((n) => n || saved);
    } catch {
      /* ignore */
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [open]);

  useEffect(() => {
    if (step !== "write") return;
    const t = setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 80);
    return () => clearTimeout(t);
  }, [step]);

  const set = <K extends keyof GiftLook>(k: K, v: GiftLook[K]) => setLook((l) => ({ ...l, [k]: v }));

  function validate() {
    const e: Record<string, string> = {};
    if (!senderName.trim()) e.senderName = "Please tell us who this gift is from.";
    if (!message.trim()) e.message = "A gift needs a few warm words.";
    else if (message.trim().length < 2) e.message = "Just a little more, please.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (step === "wrap") {
      setStep("write");
      return;
    }
    if (sending || !validate()) return;
    setSending(true);
    setFormError(null);
    try {
      const res = await fetch(`/api/trees/${encodeURIComponent(treeId)}/gifts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          title,
          message,
          ...look,
          website,
          elapsedMs: Date.now() - openedAt.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setFormError(data.error || "Something went wrong. Please try again.");
        return;
      }
      try {
        sessionStorage.setItem(NAME_KEY, senderName.trim());
      } catch {
        /* ignore */
      }
      setTitle("");
      setMessage("");
      onCreated(data.gift as GiftSummary);
    } catch {
      setFormError("You seem to be offline. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  const remaining = LIMITS.message - message.length;

  return (
    <Modal open={open} onClose={onClose} label="Leave a gift" className="max-w-[520px]">
      <form onSubmit={submit} noValidate className="relative p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] uppercase tracking-[0.2em] text-ink-mute">
              Step {step === "wrap" ? 1 : 2} of 2 · for {treeName}
            </p>
            <h2 className="mt-1.5 font-display text-[2.1rem] font-light leading-tight">
              {step === "wrap" ? (
                <>
                  Wrap your <span className="italic">gift</span>
                </>
              ) : (
                <>
                  Write a <span className="italic">note</span>
                </>
              )}
            </h2>
          </div>
          <CloseButton onClick={onClose} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {step === "wrap" ? (
            <motion.div
              key="wrap"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* preview */}
              <div className="relative mt-5 flex h-52 items-center justify-center overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_50%_40%,#ffffff,#ece6da)] sm:h-56">
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={look.shape}
                    className="h-40 w-48 sm:h-44 sm:w-52"
                    initial={{ opacity: 0, scale: 0.85, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 240, damping: 22 }}
                  >
                    <motion.div
                      className="h-full w-full"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <GiftIcon look={look} glow className="h-full w-full" />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
                <button
                  type="button"
                  onClick={() => setLook(randomLook())}
                  className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs text-ink shadow-sm ring-1 ring-ink/5 transition hover:bg-white"
                >
                  <ShuffleGlyph /> Surprise me
                </button>
              </div>

              {/* tabs */}
              <div role="tablist" aria-label="Customise your gift" className="mt-5 flex gap-5 border-b border-ink/10">
                {TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.key}
                    onClick={() => setTab(t.key)}
                    className={`relative -mb-px pb-2.5 text-sm transition ${tab === t.key ? "text-ink" : "text-ink-mute hover:text-ink-soft"}`}
                  >
                    {t.label}
                    {tab === t.key && (
                      <motion.span layoutId="gift-tab" className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-ink" />
                    )}
                  </button>
                ))}
              </div>

              <div role="tabpanel" className="rail -mx-6 mt-4 flex min-h-[84px] items-start gap-2.5 overflow-x-auto px-6 pb-1 sm:-mx-8 sm:px-8">
                {tab === "shape" &&
                  SHAPE_KEYS.map((k) => (
                    <Option key={k} active={look.shape === k} label={SHAPES[k].label} onClick={() => set("shape", k)}>
                      <GiftIcon look={{ ...look, shape: k }} className="h-12 w-14" />
                    </Option>
                  ))}
                {tab === "wrap" &&
                  WRAP_KEYS.map((k) => (
                    <Swatch key={k} color={WRAPS[k].base} active={look.wrap === k} label={WRAPS[k].label} onClick={() => set("wrap", k)} />
                  ))}
                {tab === "ribbon" &&
                  RIBBON_KEYS.map((k) => (
                    <Swatch key={k} color={RIBBONS[k].base} active={look.ribbon === k} label={RIBBONS[k].label} onClick={() => set("ribbon", k)} />
                  ))}
                {tab === "pattern" &&
                  PATTERN_KEYS.map((k) => (
                    <Option key={k} active={look.pattern === k} label={PATTERNS[k].label} onClick={() => set("pattern", k)}>
                      <PatternSwatch look={{ ...look, pattern: k }} className="h-full w-full" />
                    </Option>
                  ))}
              </div>

              <button type="submit" className="btn-ink mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-[15px] font-medium">
                Next: write a note <span aria-hidden>→</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="write"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mt-6 space-y-5">
                <Field label="From" error={errors.senderName} count={`${senderName.length}/${LIMITS.name}`}>
                  <input
                    ref={nameRef}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    maxLength={LIMITS.name}
                    autoComplete="name"
                    placeholder="Your name"
                    className="field"
                    aria-invalid={!!errors.senderName}
                  />
                </Field>
                <Field label="Title" hint="optional" error={errors.title} count={`${title.length}/${LIMITS.title}`}>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={LIMITS.title}
                    placeholder="A cup of cocoa, a warm hug…"
                    className="field"
                    aria-invalid={!!errors.title}
                  />
                </Field>
                <Field
                  label="Message"
                  error={errors.message}
                  count={<span className={remaining < 40 ? "text-berry" : ""}>{remaining}</span>}
                >
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={LIMITS.message}
                    rows={4}
                    placeholder="Write something from the heart…"
                    className="field min-h-28"
                    aria-invalid={!!errors.message}
                  />
                </Field>

                {/* honeypot: hidden from people, irresistible to bots */}
                <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </label>
                </div>

                <AnimatePresence>
                  {formError && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      role="alert"
                      className="rounded-2xl bg-berry/10 px-4 py-2.5 text-sm text-berry"
                    >
                      {formError}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-7 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep("wrap")}
                  className="flex shrink-0 items-center gap-2 rounded-full py-2 pr-2 text-sm text-ink-soft transition hover:text-ink"
                  aria-label="Back to wrapping"
                >
                  <GiftIcon look={look} className="h-11 w-12" />
                  <span className="hidden sm:inline">Back</span>
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="btn-ink flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-4 text-[15px] font-medium"
                >
                  {sending ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper-50/30 border-t-paper-50" />
                      Wrapping…
                    </>
                  ) : (
                    "Place it under the tree"
                  )}
                </button>
              </div>
              <p className="mt-4 text-center text-xs text-ink-mute">Your name and message stay wrapped until someone opens your gift.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </Modal>
  );
}

type Tab = "shape" | "wrap" | "ribbon" | "pattern";
const TABS: { key: Tab; label: string }[] = [
  { key: "shape", label: "Box" },
  { key: "wrap", label: "Paper" },
  { key: "ribbon", label: "Ribbon" },
  { key: "pattern", label: "Pattern" },
];

function ShuffleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
    </svg>
  );
}

function Swatch({ color, active, label, onClick }: { color: string; active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className="group flex w-14 shrink-0 flex-col items-center gap-1.5"
    >
      <span
        className={`block h-11 w-11 rounded-full transition duration-300 ${
          active ? "ring-2 ring-ink ring-offset-2 ring-offset-paper-50" : "ring-1 ring-ink/10 group-hover:scale-105"
        }`}
        style={{ background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.45), transparent 50%), ${color}` }}
      />
      <span className={`w-full truncate text-center text-[11px] ${active ? "text-ink" : "text-ink-mute"}`}>{label}</span>
    </button>
  );
}

function Option({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} title={label} className="group flex w-[72px] shrink-0 flex-col items-center gap-1.5">
      <span
        className={`flex h-14 w-full items-center justify-center overflow-hidden rounded-2xl transition duration-300 ${
          active ? "bg-white ring-2 ring-ink" : "bg-paper-200/60 ring-1 ring-transparent group-hover:bg-paper-200"
        }`}
      >
        {children}
      </span>
      <span className={`text-[11px] ${active ? "text-ink" : "text-ink-mute"}`}>{label}</span>
    </button>
  );
}

function Field({
  label,
  hint,
  error,
  count,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  count?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[12px] uppercase tracking-[0.16em] text-ink-mute">
        <span>
          {label}
          {hint && <span className="ml-2 normal-case tracking-normal text-ink-mute/70">({hint})</span>}
        </span>
        {count && <span className="tabular-nums tracking-normal">{count}</span>}
      </span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 block text-xs text-berry">
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}
