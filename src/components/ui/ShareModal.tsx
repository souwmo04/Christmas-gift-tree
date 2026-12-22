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
  /** the creator's private link (only shown to the owner of a creator-only tree) */
  ownerLink?: string | null;
}

export function ShareModal({ open, onClose, path, treeName, welcome = false, onCopied, ownerLink }: Props) {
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

  const [ownerCopied, setOwnerCopied] = useState(false);

  async function copy() {
    await writeClipboard(url);
    setCopied(true);
    onCopied();
    setTimeout(() => setCopied(false), 2200);
  }

  async function copyOwner() {
    if (!ownerLink) return;
    await writeClipboard(ownerLink);
    setOwnerCopied(true);
    setTimeout(() => setOwnerCopied(false), 2200);
  }

  async function writeClipboard(value: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // fallback for older browsers / insecure contexts
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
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
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] uppercase tracking-[0.2em] text-ink-mute">{welcome ? "Your tree is ready" : "Share the magic"}</p>
            <h2 className="mt-1.5 font-display text-[2.1rem] font-light leading-tight">
              {welcome ? <>Now invite <span className="italic">your people</span></> : <>Share this <span className="italic">tree</span></>}
            </h2>
          </div>
          <CloseButton onClick={onClose} />
        </div>
        <p className="relative mt-3 text-[15px] leading-relaxed text-ink-soft">
          {welcome
            ? "Send this link to friends and family. Anyone with it can visit your tree and leave a gift beneath its branches."
            : "Anyone with this link can visit the tree and leave a gift for it."}
        </p>

        <div className="relative mt-6 flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 ring-1 ring-ink/10">
          <input
            readOnly
            value={url}
            aria-label="Tree link"
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none"
          />
          <button
            type="button"
            data-autofocus
            onClick={copy}
            className="btn-ink shrink-0 rounded-full px-5 py-2.5 text-sm font-medium"
          >
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>

        <div className="relative mt-4 grid grid-cols-3 gap-2 text-sm">
          {canShare && (
            <button type="button" onClick={nativeShare} className="btn-line col-span-3 rounded-full px-3 py-2.5">
              Share via…
            </button>
          )}
          <a
            className="btn-line rounded-full px-3 py-2.5 text-center"
            href={`https://wa.me/?text=${enc(`${text} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a
            className="btn-line rounded-full px-3 py-2.5 text-center"
            href={`https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            X
          </a>
          <a
            className="btn-line rounded-full px-3 py-2.5 text-center"
            href={`mailto:?subject=${enc(treeName)}&body=${enc(`${text}\n\n${url}`)}`}
          >
            Email
          </a>
        </div>

        {ownerLink && (
          <div className="relative mt-7 rounded-2xl bg-paper-200/70 p-4 ring-1 ring-ink/5">
            <p className="text-[12px] uppercase tracking-[0.16em] text-ink-mute">Only for you · keep it secret</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              Only you can open the gifts on this tree. This browser remembers you. To open them on another phone or
              computer, use your private link. Don&apos;t share it: anyone with it can open your gifts.
            </p>
            <button type="button" onClick={copyOwner} className="btn-line mt-3 w-full rounded-full px-4 py-2.5 text-sm">
              {ownerCopied ? "Private link copied" : "Copy my private link"}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
