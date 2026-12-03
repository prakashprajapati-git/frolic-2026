import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-[#0c0908] px-6 py-16 text-[#fbeee0]">
      <div className="mx-auto max-w-5xl border border-[#fbeee0]/15 bg-[#170f0d] p-8">
        <p className="font-helvetica text-xs uppercase tracking-[0.18em] text-[#e0341f]">
          // CONTROL CENTER
        </p>
        <h1 className="mt-3 font-display text-4xl uppercase leading-none sm:text-5xl">
          FROLIC Admin Dashboard
        </h1>
        <p className="mt-3 font-helvetica text-sm text-[#fbeee0]/70">
          Live match score updates, fixture management, and branch points console coming next.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block border border-[#fbeee0]/25 px-4 py-2 font-helvetica text-xs uppercase tracking-widest text-[#ffecd8] transition-colors hover:border-[#e0341f] hover:text-[#e0341f]"
        >
          Back to Arena
        </Link>
      </div>
    </main>
  );
}
