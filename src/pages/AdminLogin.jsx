import { Link } from 'react-router-dom';

export default function AdminLogin() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0c0908] px-6 text-[#fbeee0]">
      <div className="w-full max-w-md border border-[#fbeee0]/15 bg-[#170f0d] p-8">
        <p className="font-helvetica text-xs uppercase tracking-[0.18em] text-[#e0341f]">
          // FROLIC ADMIN
        </p>
        <h1 className="mt-3 font-display text-4xl uppercase leading-none">
          Official Sign In
        </h1>
        <p className="mt-3 font-helvetica text-sm text-[#fbeee0]/70">
          Supabase authentication and scorekeeper access coming in the admin build step.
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
