export default function Home() {
  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-center bg-black px-6 text-center text-[#ffecd8]">
      <p className="font-helvetica text-xs uppercase tracking-[0.2em] text-[#fbeee0]/60">
        // FROLIC 2026
      </p>
      <h1
        className="mt-4 font-display uppercase leading-[0.9] text-[#ffecd8]"
        style={{ fontSize: 'clamp(64px, 16vw, 220px)' }}
      >
        FROLIC
      </h1>
      <p className="mt-6 max-w-xl font-helvetica text-sm text-[#fbeee0]/75 sm:text-base">
        3 Days · 7 Branches · 9 Sports. Home page experience coming next.
      </p>
    </section>
  );
}
