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
import { GiftIcon } from "./GiftArt";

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
  const openedAt = useRef(0);

  useEffect(() => {
    if (!open) return;
    openedAt.current = Date.now();
    /* eslint-disable react-hooks/set-state-in-effect -- reset the form each time it opens */
    setLook(randomLook());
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
    <Modal open={open} onClose={onClose} label="Leave a gift" className="max-w-4xl">
      <form onSubmit={submit} noValidate className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* ── preview & wrapping ── */}
        <div className="relative overflow-hidden border-b border-white/5 p-5 sm:p-7 md:border-b-0 md:border-r">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,206,120,0.18),transparent_60%)]" />
          <div className="relative flex items-start justify-between md:hidden">
            <h2 className="font-display text-3xl italic text-gold-100">Leave a gift</h2>
            <CloseButton onClick={onClose} />
          </div>

          <div className="relative mx-auto flex h-36 w-44 items-center justify-center sm:h-52 sm:w-60">
            <div className="light-rays pointer-events-none absolute -inset-16 opacity-50" />
            <AnimatePresence mode="popLayout">
              <motion.div
                key={look.shape}
                className="relative h-full w-full"
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
              >
                <motion.div
                  className="h-full w-full"
                  animate={{ y: [0, -6, 0], rotate: [0, -1.5, 0, 1.5, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <GiftIcon look={look} glow className="h-full w-full drop-shadow-[0_10px_25px_rgba(0,0,0,0.45)]" />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative mt-4 space-y-4">
            <Picker label="Shape">
              {SHAPE_KEYS.map((k) => (
                <Chip key={k} active={look.shape === k} onClick={() => set("shape", k)} label={SHAPES[k].label}>
                  <GiftIcon look={{ ...look, shape: k }} className="h-10 w-11" />
                </Chip>
              ))}
            </Picker>
            <Picker label="Wrapping">
              {WRAP_KEYS.map((k) => (
                <Swatch key={k} color={WRAPS[k].base} active={look.wrap === k} label={WRAPS[k].label} onClick={() => set("wrap", k)} />
              ))}
            </Picker>
            <Picker label="Ribbon">
              {RIBBON_KEYS.map((k) => (
                <Swatch key={k} color={RIBBONS[k].base} active={look.ribbon === k} label={RIBBONS[k].label} onClick={() => set("ribbon", k)} />
              ))}
            </Picker>
            <Picker label="Pattern">
              {PATTERN_KEYS.map((k) => (
                <Chip key={k} active={look.pattern === k} onClick={() => set("pattern", k)} label={PATTERNS[k].label}>
                  <span className="px-1 text-xs">{PATTERNS[k].label}</span>
                </Chip>
              ))}
            </Picker>
            <button
              type="button"
              onClick={() => setLook(randomLook())}
              className="text-xs tracking-wide text-gold-200/80 underline decoration-gold-300/40 underline-offset-4 transition hover:text-gold-100"
            >
              ✦ Surprise me
            </button>
          </div>
        </div>

        {/* ── message ── */}
        <div className="relative p-5 sm:p-7">
          <div className="hidden items-start justify-between md:flex">
            <div>
              <h2 className="font-display text-4xl italic text-gold-100">Leave a gift</h2>
              <p className="mt-1 text-sm text-champagne/60">for {treeName}</p>
            </div>
            <CloseButton onClick={onClose} />
          </div>

          <div className="mt-2 space-y-4 md:mt-6">
            <Field label="Your name" error={errors.senderName} count={`${senderName.length}/${LIMITS.name}`}>
              <input
                data-autofocus
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                maxLength={LIMITS.name}
                autoComplete="name"
                placeholder="Who is this gift from?"
                className="input"
                aria-invalid={!!errors.senderName}
              />
            </Field>
            <Field label="Gift title" hint="optional" error={errors.title} count={`${title.length}/${LIMITS.title}`}>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={LIMITS.title}
                placeholder="A cup of cocoa, a warm hug…"
                className="input"
                aria-invalid={!!errors.title}
              />
            </Field>
            <Field
              label="Your message"
              error={errors.message}
              count={<span className={remaining < 40 ? "text-gold-300" : ""}>{remaining}</span>}
            >
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={LIMITS.message}
                rows={5}
                placeholder="Write something from the heart…"
                className="input min-h-32 resize-y leading-relaxed"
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
                  className="rounded-xl bg-berry/15 px-4 py-2.5 text-sm text-[#ffc9c2] ring-1 ring-berry/40"
                >
                  {formError}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={sending}
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold tracking-wide"
            >
              {sending ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#2a1a05]/30 border-t-[#2a1a05]" />
                  Wrapping your gift…
                </>
              ) : (
                <>Place it under the tree ✦</>
              )}
            </button>
            <p className="text-center text-[11px] text-champagne/45">
              Your name and message stay wrapped until someone opens your gift.
            </p>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function Picker({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[11px] uppercase tracking-[0.2em] text-champagne/55">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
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
      className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-night-900 transition duration-300 hover:scale-110 ${
        active ? "scale-110 ring-2 ring-gold-200" : "ring-1 ring-white/20"
      }`}
      style={{
        background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.55), transparent 45%), ${color}`,
      }}
    />
  );
}

function Chip({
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
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`flex min-h-9 items-center justify-center rounded-xl px-2 transition duration-300 ${
        active
          ? "bg-gold-300/20 text-gold-100 ring-1 ring-gold-200/70"
          : "bg-white/[0.04] text-champagne/70 ring-1 ring-white/10 hover:bg-white/10"
      }`}
    >
      {children}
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
      <span className="mb-1.5 flex items-baseline justify-between text-[11px] uppercase tracking-[0.2em] text-champagne/60">
        <span>
          {label}
          {hint && <span className="ml-2 normal-case tracking-normal text-champagne/35">({hint})</span>}
        </span>
        {count && <span className="tabular-nums tracking-normal text-champagne/35">{count}</span>}
      </span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-1.5 block text-xs text-[#ffb4a8]"
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}
