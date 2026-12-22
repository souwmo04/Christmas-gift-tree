"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";
import { GiftList } from "@/components/gift/GiftList";
import { LeaveGiftModal } from "@/components/gift/LeaveGiftModal";
import { OpenGiftModal } from "@/components/gift/OpenGiftModal";
import { MusicControl } from "@/components/music/MusicControl";
import { TreeScene } from "@/components/scene/TreeScene";
import { Countdown } from "@/components/ui/Countdown";
import { CreateTreeModal } from "@/components/ui/CreateTreeModal";
import { ShareModal } from "@/components/ui/ShareModal";
import { Toast } from "@/components/ui/Toast";
import type { GiftSummary, Tree } from "@/lib/types";

interface Props {
  tree: Tree;
  initialGifts: GiftSummary[];
  isHome: boolean;
  welcome?: boolean;
  signature: string;
  storageError?: string | null;
}

const ease = [0.22, 1, 0.36, 1] as const;

export function TreeExperience({ tree, initialGifts, isHome, welcome = false, signature, storageError }: Props) {
  const reduce = useReducedMotion();
  const [gifts, setGifts] = useState(initialGifts);
  const [newGiftId, setNewGiftId] = useState<string | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(welcome);
  const [createOpen, setCreateOpen] = useState(false);
  const [opening, setOpening] = useState<GiftSummary | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scenePath = `/tree/${tree.id}`;

  const showToast = useCallback((msg: string) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // drop ?welcome=1 from the address bar once shown
  useEffect(() => {
    if (welcome) window.history.replaceState(null, "", scenePath);
  }, [welcome, scenePath]);

  // keep gifts fresh for everyone looking at the same tree
  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/trees/${encodeURIComponent(tree.id)}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { gifts: GiftSummary[] };
      setGifts((prev) => (data.gifts.length === prev.length && data.gifts.at(-1)?.id === prev.at(-1)?.id ? prev : data.gifts));
    } catch {
      /* offline — try again later */
    }
  }, [tree.id]);

  useEffect(() => {
    if (storageError) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 20_000);
    const onVisible = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh, storageError]);

  const onCreated = (gift: GiftSummary) => {
    setLeaveOpen(false);
    setGifts((g) => (g.some((x) => x.id === gift.id) ? g : [...g, gift]));
    setNewGiftId(gift.id);
    showToast("Your gift is glowing under the tree ✨");
    document.getElementById("tree-stage")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  };

  const openLeave = () => {
    setOpening(null);
    setLeaveOpen(true);
  };

  const count = gifts.length;

  return (
    <>
      <Atmosphere />

      {/* header */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          scrolled ? "bg-night-950/55 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl" : ""
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] transition-[padding] duration-500 sm:px-8 ${
            scrolled ? "pb-2.5 pt-[max(0.6rem,env(safe-area-inset-top))]!" : "pb-0"
          }`}
        >
          <Link href="/" className="group flex items-center gap-2 text-champagne/90" aria-label="A Little Christmas Magic — home">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold-300 transition duration-500 group-hover:rotate-[72deg]" aria-hidden>
              <path
                fill="currentColor"
                d="M12 2l2.6 6.2 6.7.5-5.1 4.4 1.6 6.5L12 16.1 6.2 19.6l1.6-6.5L2.7 8.7l6.7-.5z"
              />
            </svg>
            <span className="hidden font-display text-lg italic tracking-wide sm:inline">Christmas Gift Tree</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="btn-ghost glass hidden rounded-full px-4 py-2 text-xs font-medium tracking-wide sm:block"
            >
              Plant your own tree
            </button>
            <MusicControl />
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* ── hero ── */}
        <section className="hero-grid mx-auto min-h-[100svh] max-w-7xl gap-x-6 px-4 pb-10 pt-[7.75rem] sm:px-8 sm:pt-24 min-[860px]:pb-6 min-[860px]:pt-20">
          <motion.div
            style={{ gridArea: "head" }}
            className="relative z-10 text-center min-[860px]:self-end min-[860px]:text-left"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } } }}
          >
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.9, ease }}
              className="inline-flex items-center gap-2 rounded-full border border-gold-200/20 bg-white/[0.03] px-3.5 py-1.5 text-[11px] uppercase tracking-[0.28em] text-gold-200/90"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold-300 shadow-[0_0_8px_2px_rgba(233,196,106,0.7)]" />
              {tree.name}
            </motion.p>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 1, ease }}
              className="mt-5 font-display text-[2.9rem] font-medium leading-[0.95] tracking-tight text-snow sm:text-6xl min-[860px]:text-[3.3rem] xl:text-[4.6rem]"
            >
              A Little <br className="hidden xl:block" />
              Christmas{" "}
              <span className="text-gold-gradient relative inline-block pr-2 font-script text-[1.25em] font-normal leading-none">
                Magic
              </span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              transition={{ duration: 1, ease }}
              className="mt-4 font-display text-xl italic text-champagne/90 sm:text-2xl"
            >
              Every little gift carries a little piece of love.
            </motion.p>
            <motion.p
              variants={fadeUp}
              transition={{ duration: 1, ease }}
              className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-champagne/60 min-[860px]:mx-0"
            >
              Come in from the cold. Leave a few warm words beneath the branches — the tree will keep them glowing until
              someone opens them.
            </motion.p>
          </motion.div>

          <motion.div
            id="tree-stage"
            style={{ gridArea: "tree" }}
            className="relative mx-auto -mt-2 aspect-[800/960] w-full max-w-[min(100%,560px)] self-center sm:max-w-[600px] min-[860px]:mt-0 min-[860px]:max-h-[calc(100svh-5rem)] min-[860px]:max-w-none min-[860px]:justify-self-center"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.6, ease, delay: 0.1 }}
          >
            <div className="parallax h-full w-full" style={{ "--depth": -5 } as React.CSSProperties}>
              <TreeScene gifts={gifts} newGiftId={newGiftId} onOpen={setOpening} />
            </div>
          </motion.div>

          <motion.div
            style={{ gridArea: "rest" }}
            className="relative z-10 mx-auto w-full max-w-md min-[860px]:mx-0 min-[860px]:self-start"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 0.75 }}
          >
            <a
              href="#gifts"
              className="mb-6 mt-2 flex items-center justify-center gap-2 text-sm text-champagne/80 transition hover:text-gold-100 min-[860px]:mt-7 min-[860px]:justify-start"
            >
              <span className="text-gold-300">✦</span>
              <span className="relative inline-flex h-6 min-w-[1.5ch] justify-center overflow-hidden font-display text-2xl leading-6 text-gold-100 lining-nums tabular-nums">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={count}
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    transition={{ duration: 0.5, ease }}
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span>{count === 1 ? "gift" : "gifts"} under the tree</span>
            </a>

            <Countdown />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={openLeave}
                disabled={!!storageError}
                className="btn-gold flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold tracking-wide"
              >
                <GiftGlyph /> Leave a gift
              </button>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="btn-ghost flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium tracking-wide"
              >
                <ShareGlyph /> Share this tree
              </button>
            </div>
            {storageError && (
              <p className="mt-4 rounded-2xl bg-berry/15 px-4 py-3 text-center text-xs text-[#ffc9c2] ring-1 ring-berry/30">
                Gifts are resting for now: {storageError}
              </p>
            )}
          </motion.div>
        </section>

        {/* ── gifts ── */}
        <section id="gifts" className="relative mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 pt-10 sm:px-8">
          <motion.div
            className="mb-10 text-center"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease }}
          >
            <p className="text-[11px] uppercase tracking-[0.3em] text-gold-200/80">Beneath the branches</p>
            <h2 className="mt-3 font-display text-4xl italic text-snow sm:text-5xl">Gifts under the tree</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-champagne/60">
              {count > 0
                ? `${count} ${count === 1 ? "gift is" : "gifts are"} waiting. Tap one to unwrap it and discover who it's from.`
                : "Nothing here yet — but every tree starts with a single gift."}
            </p>
          </motion.div>
          <GiftList gifts={gifts} newGiftId={newGiftId} onOpen={setOpening} onLeaveGift={openLeave} />
        </section>

        {/* ── closing card ── */}
        <section className="relative mx-auto max-w-3xl px-4 pb-16 sm:px-8">
          <motion.div
            className="glass relative overflow-hidden rounded-[32px] px-6 py-10 text-center sm:px-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1, ease }}
          >
            <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,210,130,0.22),transparent_70%)]" />
            <h2 className="relative font-display text-3xl italic text-gold-100 sm:text-4xl">
              {isHome ? "Want a tree of your own?" : "Spread a little more magic"}
            </h2>
            <p className="relative mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-champagne/65">
              Plant a glowing tree with its own link, share it with the people you love, and watch the gifts gather
              beneath its branches.
            </p>
            <div className="relative mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="btn-gold rounded-full px-7 py-3.5 text-[15px] font-semibold tracking-wide"
              >
                Plant your own tree ✦
              </button>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="btn-ghost rounded-full px-7 py-3.5 text-[15px] font-medium tracking-wide"
              >
                Copy this tree&apos;s link
              </button>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="relative z-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-center">
        <div className="mx-auto mb-6 h-px w-40 bg-gradient-to-r from-transparent via-gold-300/40 to-transparent" />
        <p className="text-xs uppercase tracking-[0.3em] text-champagne/40">Made with love &amp; a little magic</p>
        <p className="mt-2 font-script text-4xl text-gold-gradient">{signature}</p>
        <p className="mt-4 text-[11px] text-champagne/30">
          Music: “Under the Glowing Branches”, an original lullaby · Merry Christmas {new Date(tree.createdAt).getFullYear()}
        </p>
      </footer>

      <LeaveGiftModal
        open={leaveOpen}
        treeId={tree.id}
        treeName={tree.name}
        onClose={() => setLeaveOpen(false)}
        onCreated={onCreated}
      />
      <OpenGiftModal gift={opening} treeId={tree.id} onClose={() => setOpening(null)} onLeaveGift={openLeave} />
      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        path={scenePath}
        treeName={tree.name}
        welcome={welcome}
        onCopied={() => showToast("Link copied — send it to someone you love 🎄")}
      />
      <CreateTreeModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <Toast message={toast} />
    </>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 22, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

function GiftGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </svg>
  );
}

function ShareGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v14" />
    </svg>
  );
}
