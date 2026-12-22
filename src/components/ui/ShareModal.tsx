"use client";

import { useEffect, useState } from "react";
import { CloseButton, Modal } from "./Modal";

interface Props {
  open: boolean;
  onClose: () => void;
  path: string;
  treeName: string;
  welcome?: boolean;
  onCopied: () => void;
}

export function ShareModal({ open, onClose, path, treeName, welcome = false, onCopied }: Props) {
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- browser-only values */
    setUrl(`${window.location.origin}${path}`);
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [path]);

  const text = `Come leave a little gift under ${treeName} 🎄✨`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // fallback for older browsers / insecure contexts
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    onCopied();
    setTimeout(() => setCopied(false), 2200);
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: treeName, text, url });
    } catch {
      /* user cancelled */
    }
  }

  const enc = encodeURIComponent;

  return (
    <Modal open={open} onClose={onClose} label="Share this tree" className="max-w-md">
      <div className="relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,210,130,0.25),transparent_70%)]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold-200/80">{welcome ? "Your tree is ready" : "Share the magic"}</p>
            <h2 className="mt-2 font-display text-3xl italic leading-tight text-gold-100">
              {welcome ? "Now invite your people" : "Share this tree"}
            </h2>
          </div>
          <CloseButton onClick={onClose} />
        </div>
        <p className="relative mt-3 text-sm leading-relaxed text-champagne/70">
          {welcome
            ? "Send this link to friends and family. Anyone with it can visit your tree and leave a gift beneath its branches."
            : "Anyone with this link can visit the tree and leave a gift for it."}
        </p>

        <div className="relative mt-6 flex items-center gap-2 rounded-2xl bg-night-950/70 p-1.5 pl-4 ring-1 ring-gold-200/15">
          <input
            readOnly
            value={url}
            aria-label="Tree link"
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent text-sm text-champagne/90 outline-none"
          />
          <button
            type="button"
            data-autofocus
            onClick={copy}
            className="btn-gold shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            {copied ? "Copied ✓" : "Copy link"}
          </button>
        </div>

        <div className="relative mt-4 grid grid-cols-3 gap-2 text-sm">
          {canShare && (
            <button type="button" onClick={nativeShare} className="btn-ghost col-span-3 rounded-xl px-3 py-2.5 font-medium">
              Share via…
            </button>
          )}
          <a
            className="btn-ghost rounded-xl px-3 py-2.5 text-center"
            href={`https://wa.me/?text=${enc(`${text} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a
            className="btn-ghost rounded-xl px-3 py-2.5 text-center"
            href={`https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            X
          </a>
          <a
            className="btn-ghost rounded-xl px-3 py-2.5 text-center"
            href={`mailto:?subject=${enc(treeName)}&body=${enc(`${text}\n\n${url}`)}`}
          >
            Email
          </a>
        </div>
      </div>
    </Modal>
  );
}
