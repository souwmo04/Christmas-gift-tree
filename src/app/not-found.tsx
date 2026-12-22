import Link from "next/link";

export default function NotFound() {
  return (
    <main
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center"
      style={{ background: "radial-gradient(120% 80% at 50% 0%, #17295a 0%, #0c1735 40%, #050a17 100%)" }}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,210,130,0.18),transparent_70%)]" />
      <svg viewBox="0 0 120 140" className="relative h-28 w-24 opacity-70" aria-hidden>
        <path d="M60 10 L100 110 L20 110 Z" fill="#0c4a35" />
        <path d="M60 10 L100 110 L20 110 Z" fill="none" stroke="#f6f3ec" strokeWidth="2" strokeDasharray="3 6" opacity="0.5" />
        <rect x="53" y="110" width="14" height="18" fill="#3a2414" />
        <circle cx="60" cy="10" r="5" fill="#e9c46a" />
      </svg>
      <p className="relative mt-6 text-[11px] uppercase tracking-[0.3em] text-gold-200/80">Lost in the snow</p>
      <h1 className="relative mt-3 font-display text-4xl italic text-snow sm:text-5xl">We couldn&apos;t find this tree</h1>
      <p className="relative mt-3 max-w-sm text-sm leading-relaxed text-[#f1e2bf]/60">
        The link may be mistyped, or the snow has covered the path. Let&apos;s get you back to the warm glow.
      </p>
      <Link href="/" className="btn-gold relative mt-8 rounded-full px-7 py-3 text-sm font-semibold">
        Back to the magic tree ✦
      </Link>
    </main>
  );
}
