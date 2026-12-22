"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LIMITS } from "@/lib/config";
import { CloseButton, Modal } from "./Modal";

export function CreateTreeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const openedAt = useRef(0);

  useEffect(() => {
    if (open) {
      openedAt.current = Date.now();
      setError(null); // eslint-disable-line react-hooks/set-state-in-effect -- reset on open
    }
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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
        body: JSON.stringify({ ownerName: name, website, elapsedMs: Date.now() - openedAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.fields?.ownerName || data.error || "Something went wrong. Please try again.");
        setBusy(false);
        return;
      }
      router.push(`/tree/${data.tree.id}?welcome=1`);
    } catch {
      setError("You seem to be offline. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} label="Plant your own tree" className="max-w-md">
      <form onSubmit={submit} noValidate className="relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(70,200,140,0.22),transparent_70%)]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold-200/80">Your own little magic</p>
            <h2 className="mt-2 font-display text-3xl italic leading-tight text-gold-100">Plant your own tree</h2>
          </div>
          <CloseButton onClick={onClose} />
        </div>
        <p className="relative mt-3 text-sm leading-relaxed text-champagne/70">
          You&apos;ll get a glowing tree with its own link. Share it, and the people you love can leave gifts beneath it.
        </p>
        <label className="relative mt-6 block">
          <span className="mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-champagne/60">Your name</span>
          <input
            data-autofocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.treeOwner}
            placeholder="e.g. Maya"
            autoComplete="given-name"
            className="input"
            aria-invalid={!!error}
          />
          {name.trim() && (
            <span className="mt-2 block text-xs text-champagne/50">
              It will be called <em className="text-gold-200">{name.trim()}&apos;s Christmas Tree</em>
            </span>
          )}
        </label>
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
        {error && (
          <p role="alert" className="relative mt-3 text-sm text-[#ffb4a8]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="btn-gold relative mt-6 w-full rounded-full px-6 py-3.5 text-[15px] font-semibold tracking-wide"
        >
          {busy ? "Planting…" : "Plant my tree ✦"}
        </button>
      </form>
    </Modal>
  );
}
