import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-paper px-6 text-center">
      <svg viewBox="0 0 120 140" className="h-28 w-24" aria-hidden>
        <path d="M60 14 L98 112 L22 112 Z" fill="none" stroke="#1b231f" strokeWidth="1.5" strokeDasharray="4 6" />
        <rect x="54" y="112" width="12" height="16" fill="none" stroke="#1b231f" strokeWidth="1.5" />
        <circle cx="60" cy="12" r="4" fill="#c4953d" />
      </svg>
      <p className="mt-6 text-[12px] uppercase tracking-[0.22em] text-ink-mute">Lost in the snow</p>
      <h1 className="mt-3 font-display text-5xl font-light text-ink sm:text-6xl">
        We couldn&apos;t find <span className="italic">this tree</span>
      </h1>
      <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ink-soft">
        The link may be mistyped, or the snow has covered the path.
      </p>
      <Link href="/" className="btn-ink mt-8 rounded-full px-7 py-3.5 text-[15px] font-medium">
        Back to the tree
      </Link>
    </main>
  );
}
