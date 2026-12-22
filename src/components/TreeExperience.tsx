"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { forgetOwnerKey, getOwnerKey, ownerLink, rememberTree, takeOwnerKeyFromHash } from "@/lib/owner-key";
import { resolveDecor } from "@/lib/tree-decor";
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
  const decor = useMemo(() => resolveDecor(tree.decor), [tree.decor]);
  const isPrivate = !!tree.privateGifts;
  // the creator's key for this tree, once the server has confirmed it
  const [ownerKey, setOwnerKey] = useState<string | null>(null);
  const [privateLink, setPrivateLink] = useState<string | null>(null);

  useEffect(() => {
    const key = takeOwnerKeyFromHash(tree.id) ?? getOwnerKey(tree.id);
    if (!key) return;
    let live = true;
    fetch(`/api/trees/${encodeURIComponent(tree.id)}/owner`, { headers: { "x-owner-key": key }, cache: "no-store" })
      .then((r) => r.json())
      .then((d: { owner?: boolean }) => {
        if (!live) return;
        if (d.owner) {
          setOwnerKey(key);
          rememberTree({ id: tree.id, name: tree.name });
          setPrivateLink(ownerLink(window.location.origin, tree.id, key));
        } else forgetOwnerKey(tree.id);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [tree.id, tree.name]);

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
    showToast("Your gift is under the tree");
    document.getElementById("tree-stage")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  };

  const openLeave = () => {
    setOpening(null);
    setLeaveOpen(true);
  };

  const canOpen = !isPrivate || !!ownerKey;
  const tryOpen = (gift: GiftSummary) => {
    if (canOpen) setOpening(gift);
    else showToast("Only the person who planted this tree can open its gifts. You can still leave one!");
  };

  const count = gifts.length;

  return (
    <>
      <Atmosphere />

      {/* header */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-500 ${
          scrolled ? "bg-paper/95 shadow-[0_1px_0_rgba(27,35,31,0.08)]" : ""
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-5 pt-[max(1.1rem,env(safe-area-inset-top))] transition-[padding] duration-500 sm:px-10 ${
            scrolled ? "pb-2.5 pt-[max(0.6rem,env(safe-area-inset-top))]!" : "pb-0"
          }`}
        >
          <Link href="/" className="font-display text-[1.7rem] italic leading-none text-ink" aria-label="Gift Tree — home">
            Gift Tree
          </Link>
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="link-underline hidden text-sm text-ink sm:block"
            >
              Plant your own tree
            </button>
            <MusicControl />
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* ── hero ── */}
        <section className="relative mx-auto grid min-h-[100svh] max-w-[1400px] grid-cols-1 px-5 pb-10 pt-20 sm:px-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:pb-0 lg:pt-0">
          <motion.div
            id="tree-stage"
            className="relative z-0 mx-auto aspect-[800/960] w-full max-w-[520px] self-end lg:order-2 lg:h-[min(94svh,980px)] lg:w-auto lg:max-w-full lg:justify-self-center"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.6, ease, delay: 0.1 }}
          >
            <div className="parallax h-full w-full" data-depth="-4">
              <TreeScene decor={decor} gifts={gifts} newGiftId={newGiftId} onOpen={tryOpen} />
            </div>
          </motion.div>

          <motion.div
            className="relative z-10 -mt-2 max-w-[460px] self-end lg:order-1 lg:mt-0 lg:pb-[9svh]"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.35 } } }}
          >
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.9, ease }}
              className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.22em] text-ink-mute"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-berry" />
              {tree.name}
            </motion.p>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 1, ease }}
              className="mt-4 font-display text-[3.1rem] font-light leading-[0.95] text-ink sm:text-[4.2rem] lg:text-[4.6rem] xl:text-[5.4rem]"
            >
              A Little Christmas <span className="italic">Magic</span>
            </motion.h1>
            <motion.p variants={fadeUp} transition={{ duration: 1, ease }} className="mt-4 text-[17px] leading-relaxed text-ink-soft">
              Every little gift carries a little piece of love.
            </motion.p>

            <motion.div variants={fadeUp} transition={{ duration: 1, ease }} className="mt-7 border-t border-ink/12 pt-6">
              <a href="#gifts" className="group flex items-baseline gap-1.5 text-[15px] text-ink">
                <span className="relative inline-flex min-w-[1ch] justify-center overflow-hidden font-semibold tabular-nums">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={count}
                      initial={{ y: -14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 14, opacity: 0 }}
                      transition={{ duration: 0.45, ease }}
                    >
                      {count}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="font-semibold">{count === 1 ? "gift" : "gifts"} under the tree</span>
                <span className="ml-1 text-ink-mute transition group-hover:translate-y-0.5">↓</span>
              </a>
              {isPrivate && (
                <p className="mt-2 text-[13px] text-ink-mute">
                  {ownerKey ? "Only you can open these gifts." : "The gifts stay wrapped until the tree's owner opens them."}
                </p>
              )}
              <div className="mt-4">
                <Countdown />
              </div>
            </motion.div>

            <motion.div variants={fadeUp} transition={{ duration: 1, ease }} className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openLeave}
                disabled={!!storageError}
                className="btn-ink rounded-full px-7 py-3.5 text-[15px] font-medium"
              >
                Leave a gift
              </button>
              <button type="button" onClick={() => setShareOpen(true)} className="btn-line rounded-full px-6 py-3.5 text-[15px]">
                Share
              </button>
              <button type="button" onClick={() => setCreateOpen(true)} className="link-underline ml-1 text-sm text-ink-soft sm:hidden">
                Plant your own
              </button>
            </motion.div>
            {storageError && (
              <p className="mt-5 rounded-2xl bg-berry/10 px-4 py-3 text-xs leading-relaxed text-berry">
                Gifts are resting for now: {storageError}
              </p>
            )}
          </motion.div>
        </section>

        {/* ── gifts ── */}
        <section id="gifts" className="relative mx-auto max-w-[1400px] scroll-mt-20 px-5 pb-24 pt-20 sm:px-10">
          <motion.div
            className="mb-10 flex flex-col justify-between gap-4 border-b border-ink/12 pb-6 sm:flex-row sm:items-end"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease }}
          >
            <h2 className="font-display text-[2.6rem] font-light leading-none text-ink sm:text-6xl">
              Under the <span className="italic">tree</span>
            </h2>
            <p className="max-w-sm text-[15px] text-ink-soft">
              {count > 0
                ? `${count} ${count === 1 ? "gift is" : "gifts are"} waiting. Open one to see who it's from.`
                : "Nothing here yet — every tree starts with a single gift."}
            </p>
          </motion.div>
          <GiftList gifts={gifts} newGiftId={newGiftId} onOpen={tryOpen} onLeaveGift={openLeave} />
        </section>

        {/* ── closing ── */}
        <section className="relative mx-auto max-w-[1400px] px-5 pb-20 sm:px-10">
          <motion.div
            className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-fir px-7 py-10 text-paper-50 sm:flex-row sm:items-center sm:px-12 sm:py-12"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1, ease }}
          >
            <div>
              <h2 className="font-display text-4xl font-light leading-tight sm:text-5xl">
                {isHome ? (
                  <>
                    Want a tree of <span className="italic">your own?</span>
                  </>
                ) : (
                  <>
                    Spread a little <span className="italic">more magic</span>
                  </>
                )}
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-paper-50/70">
                Plant a tree with its own link, share it with the people you love, and watch the gifts gather.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="shrink-0 rounded-full bg-paper-50 px-7 py-3.5 text-[15px] font-medium text-ink transition hover:bg-white"
            >
              Plant your own tree
            </button>
          </motion.div>
        </section>
      </main>

      <footer className="relative z-10 mx-auto flex max-w-[1400px] flex-col gap-2 px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-[13px] text-ink-mute sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <p>
          Made with love by <span className="font-display text-lg italic text-ink">{signature}</span>
        </p>
        <p>Music: “Under the Glowing Branches”, an original lullaby · Merry Christmas {new Date(tree.createdAt).getFullYear()}</p>
      </footer>

      <LeaveGiftModal
        open={leaveOpen}
        treeId={tree.id}
        treeName={tree.name}
        onClose={() => setLeaveOpen(false)}
        onCreated={onCreated}
      />
      <OpenGiftModal gift={opening} treeId={tree.id} ownerKey={ownerKey} onClose={() => setOpening(null)} onLeaveGift={openLeave} />
      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        path={scenePath}
        treeName={tree.name}
        welcome={welcome}
        onCopied={() => showToast("Link copied — send it to someone you love")}
        ownerLink={privateLink}
        ownerKey={ownerKey}
        privateGifts={isPrivate}
      />
      <CreateTreeModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <Toast message={toast} />
    </>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0 },
};
