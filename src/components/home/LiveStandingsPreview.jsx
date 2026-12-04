import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { branches } from '../../data/branches';
import { mockFixtures, mockPointsLog } from '../../data/mockLive';

export default function LiveStandingsPreview() {
  const { standings, liveCount } = useMemo(() => {
    const totals = Object.fromEntries(
      branches.map((branch) => [
        branch.code,
        {
          ...branch,
          points: 0,
          gold: 0,
          silver: 0,
          bronze: 0,
        },
      ])
    );

    mockPointsLog.forEach((entry) => {
      const target = totals[entry.branch];
      if (!target) return;
      target.points += entry.points;
      if (entry.points === 10) target.gold += 1;
      else if (entry.points === 6) target.silver += 1;
      else if (entry.points === 4) target.bronze += 1;
    });

    const ranked = Object.values(totals).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gold !== a.gold) return b.gold - a.gold;
      return b.silver - a.silver;
    });

    const live = mockFixtures.filter((fx) => fx.status === 'LIVE').length;
    return { standings: ranked, liveCount: live };
  }, []);

  return (
    <section
      id="standings-preview"
      className="relative bg-[#0c0908] text-[#fbeee0]"
      style={{
        paddingTop: 'clamp(64px, 6.2vw, 128px)',
        paddingBottom: 'clamp(64px, 6.2vw, 128px)',
      }}
    >
      <div
        className="mx-auto w-full max-w-[2042px]"
        style={{
          paddingLeft: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingRight: 'clamp(20px, 10.3575vw, 211.5px)',
        }}
      >
        {/* SPIRIT Editorial Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-end" style={{ gap: 'clamp(8px, 0.6856vw, 14px)' }}>
              <span
                className="whitespace-nowrap font-helvetica font-normal uppercase leading-none text-[#fbeee0] [text-box:trim-both_cap_alphabetic]"
                style={{
                  fontSize: 'clamp(11px, 1.0774vw, 22px)',
                  letterSpacing: '-0.045em',
                }}
              >
                /CHAMPIONSHIP RACE
              </span>
              <img
                alt=""
                aria-hidden="true"
                className="block max-w-none shrink-0"
                src="/assets/images/rule.svg"
                style={{
                  width: 'clamp(28px, 2.7424vw, 56px)',
                  height: '1px',
                }}
              />
            </p>
            <h2
              className="mt-4 font-display font-black leading-none text-[#fbeee0]"
              style={{ fontSize: 'clamp(48px, 7.3457vw, 150px)' }}
            >
              Standings
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:pb-2">
            {liveCount > 0 && (
              <span className="inline-flex items-center gap-2 border border-[#e0341f]/50 bg-[#e0341f]/10 px-3 py-1.5 font-helvetica text-xs font-medium uppercase tracking-widest text-[#ffecd8]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#e0341f]" />
                {liveCount} Live Match{liveCount > 1 ? 'es' : ''}
              </span>
            )}
            <Link
              to="/leaderboard"
              className="inline-flex items-center gap-2 bg-white px-5 py-3 font-helvetica text-xs font-medium uppercase tracking-wider text-[#4f4f4f] transition-colors hover:bg-[#ffecd8]"
            >
              <span>Full Leaderboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/schedule"
              className="inline-flex items-center gap-2 border border-[#fbeee0]/25 px-5 py-3 font-helvetica text-xs font-medium uppercase tracking-wider text-[#fbeee0] transition-colors hover:border-[#e0341f] hover:text-[#e0341f]"
            >
              <span>3-Day Schedule</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Standings Table */}
        <div className="mt-10 overflow-hidden border border-[#fbeee0]/15 bg-[#170f0d]/70">
          <div className="hidden grid-cols-[72px_1.5fr_90px_90px_90px_110px] items-center border-b border-[#fbeee0]/15 px-6 py-3.5 font-helvetica text-[11px] uppercase tracking-[0.16em] text-[#fbeee0]/50 sm:grid">
            <span>Rank</span>
            <span>Branch</span>
            <span className="text-center">Gold</span>
            <span className="text-center">Silver</span>
            <span className="text-center">Bronze</span>
            <span className="text-right">Points</span>
          </div>

          <div className="divide-y divide-[#fbeee0]/10">
            {standings.map((branch, idx) => (
              <div
                key={branch.code}
                className="grid grid-cols-[44px_1fr_auto] items-center gap-3 px-4 py-4 transition-colors hover:bg-[#fbeee0]/[0.03] sm:grid-cols-[72px_1.5fr_90px_90px_90px_110px] sm:px-6 sm:py-5"
              >
                <span
                  className={`font-condensed text-2xl font-black leading-none sm:text-3xl ${
                    idx === 0 ? 'text-[#e0341f]' : 'text-[#fbeee0]/60'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-8 w-1 shrink-0"
                    style={{ backgroundColor: branch.accentColor }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-condensed text-xl font-black uppercase tracking-wide text-[#ffecd8] sm:text-2xl">
                        {branch.code}
                      </span>
                      <span className="hidden truncate font-helvetica text-xs text-[#fbeee0]/55 lg:inline">
                        {branch.name}
                      </span>
                    </div>
                    <p className="mt-0.5 font-helvetica text-[11px] text-[#fbeee0]/50 sm:hidden">
                      G:{branch.gold} · S:{branch.silver} · B:{branch.bronze}
                    </p>
                  </div>
                </div>

                <span className="hidden text-center font-condensed text-lg font-bold text-[#ffecd8] sm:block">
                  {branch.gold}
                </span>
                <span className="hidden text-center font-condensed text-lg font-bold text-[#fbeee0]/75 sm:block">
                  {branch.silver}
                </span>
                <span className="hidden text-center font-condensed text-lg font-bold text-[#fbeee0]/60 sm:block">
                  {branch.bronze}
                </span>

                <div className="text-right">
                  <span className="font-condensed text-3xl font-black leading-none text-[#ffecd8] sm:text-4xl">
                    {branch.points}
                  </span>
                  <span className="ml-1 font-helvetica text-[10px] uppercase tracking-wider text-[#fbeee0]/50">
                    pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
