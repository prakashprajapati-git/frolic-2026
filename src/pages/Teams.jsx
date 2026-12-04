import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Calendar, Shield, Trophy, UserCheck } from 'lucide-react';
import PageMasthead from '../components/shared/PageMasthead';
import { branches } from '../data/branches';
import { mockFixtures, mockPointsLog } from '../data/mockLive';

const GIRLS_CAPTAIN_PLACEHOLDERS = {
  CSE: 'Ananya Verma',
  ME: 'Priya Nair',
  CE: 'Shruti Kulkarni',
  EEE: 'Kavya Iyer',
  ECE: 'Neha Menon',
  BCA: 'Tanvi Joshi',
  MCA: 'Aditi Sharma',
};

export default function Teams() {
  const branchStandings = useMemo(() => {
    const statsByCode = Object.fromEntries(
      branches.map((branch) => [
        branch.code,
        {
          ...branch,
          points: 0,
          gold: 0,
          silver: 0,
          bronze: 0,
          upcomingFixtures: 0,
          liveFixtures: 0,
        },
      ])
    );

    mockPointsLog.forEach((entry) => {
      const target = statsByCode[entry.branch];
      if (!target) return;
      target.points += entry.points;
      if (entry.points === 10) target.gold += 1;
      else if (entry.points === 6) target.silver += 1;
      else if (entry.points === 4) target.bronze += 1;
    });

    mockFixtures.forEach((fx) => {
      [fx.teamA, fx.teamB].forEach((code) => {
        const target = statsByCode[code];
        if (!target) return;
        if (fx.status === 'LIVE') target.liveFixtures += 1;
        else if (fx.status === 'UPCOMING') target.upcomingFixtures += 1;
      });
    });

    const ranked = Object.values(statsByCode).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gold !== a.gold) return b.gold - a.gold;
      return b.silver - a.silver;
    });

    const rankByCode = Object.fromEntries(
      ranked.map((item, idx) => [item.code, idx + 1])
    );

    return branches.map((branch) => ({
      ...statsByCode[branch.code],
      rank: rankByCode[branch.code],
      boysCaptain: branch.boysCaptain ?? branch.captain,
      girlsCaptain:
        branch.girlsCaptain ??
        GIRLS_CAPTAIN_PLACEHOLDERS[branch.code] ??
        'Branch Captain (Girls)',
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[#0c0908] text-[#fbeee0]">
      <PageMasthead
        tag="7 COMPETING BRANCHES"
        title="Teams"
        subtitle="Meet the seven academic departments battling across Boys and Girls divisions for the FROLIC 2026 Championship Shield."
      />

      <section
        className="mx-auto w-full max-w-[2042px]"
        style={{
          paddingLeft: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingRight: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingBottom: 'clamp(64px, 6vw, 120px)',
        }}
      >
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {branchStandings.map((branch) => (
            <article
              key={branch.id}
              className="group relative flex flex-col justify-between overflow-hidden border border-[#332924] bg-[#171210] transition-colors duration-300 hover:border-[#db1f17]"
            >
              {/* Top Branch Accent Strip */}
              <div
                aria-hidden="true"
                className="h-1.5 w-full"
                style={{ backgroundColor: branch.accentColor }}
              />

              {/* SPIRIT Paper-Card Top Header */}
              <div className="relative overflow-hidden bg-[#f5f1ea] p-6 text-[#261f1c] sm:p-7">
                {/* Giant Branch Watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-5 right-3 select-none font-display text-[110px] font-black uppercase leading-none text-[#261f1c]/[0.07] sm:text-[138px]"
                >
                  {branch.code}
                </span>

                <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-block h-3 w-3 shrink-0"
                        style={{ backgroundColor: branch.accentColor }}
                      />
                      <span className="font-condensed text-xs font-bold uppercase tracking-[0.16em] text-[#261f1c]/70">
                        Branch Contingent
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-5xl uppercase leading-none text-[#261f1c] sm:text-6xl">
                      {branch.code}
                    </h2>
                    <p className="mt-1.5 font-helvetica text-sm font-semibold text-[#261f1c]/85">
                      {branch.name}
                    </p>
                  </div>

                  {/* Rank & Points Badge from mockLive.js */}
                  <div className="flex flex-col items-end gap-1.5 bg-[#0c0908] px-4 py-3 text-[#ffecd8]">
                    <div className="flex items-center gap-1.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-[#e0341f]">
                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rank #{String(branch.rank).padStart(2, '0')}</span>
                    </div>
                    <div className="font-condensed text-3xl font-black leading-none">
                      {branch.points}{' '}
                      <span className="font-helvetica text-[10px] font-medium uppercase tracking-wider text-[#fbeee0]/60">
                        PTS
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="relative z-10 mt-4 h-[3px] w-12 bg-[#db1f17]"
                />
                <p className="relative z-10 mt-3 font-helvetica text-sm italic text-[#261f1c]/75">
                  &ldquo;{branch.tagline}&rdquo;
                </p>
              </div>

              {/* Dark Arena Body: Medals, Leadership & CTAs */}
              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  {/* Podium & Fixture Mini Strip */}
                  <div className="grid grid-cols-3 gap-3 border-b border-[#332924] pb-5 text-center">
                    <div className="bg-[#0c0908] px-3 py-2.5">
                      <p className="font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                        Gold (10)
                      </p>
                      <p className="mt-1 font-condensed text-2xl font-black text-[#ffecd8]">
                        {branch.gold}
                      </p>
                    </div>
                    <div className="bg-[#0c0908] px-3 py-2.5">
                      <p className="font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                        Silver (6)
                      </p>
                      <p className="mt-1 font-condensed text-2xl font-black text-[#fbeee0]/85">
                        {branch.silver}
                      </p>
                    </div>
                    <div className="bg-[#0c0908] px-3 py-2.5">
                      <p className="font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                        Bronze (4)
                      </p>
                      <p className="mt-1 font-condensed text-2xl font-black text-[#fbeee0]/70">
                        {branch.bronze}
                      </p>
                    </div>
                  </div>

                  {/* Dedicated Captain & Coordinator Slots */}
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="border border-[#332924] bg-[#0c0908]/70 p-3.5">
                      <p className="flex items-center gap-1.5 font-helvetica text-[10px] uppercase tracking-[0.12em] text-[#fbeee0]/50">
                        <Shield
                          className="h-3 w-3 shrink-0 text-[#e0341f]"
                          aria-hidden="true"
                        />
                        <span>Captain (Boys)</span>
                      </p>
                      <p className="mt-1.5 font-condensed text-base font-bold uppercase tracking-wide text-[#ffecd8]">
                        {branch.boysCaptain}
                      </p>
                    </div>

                    <div className="border border-[#332924] bg-[#0c0908]/70 p-3.5">
                      <p className="flex items-center gap-1.5 font-helvetica text-[10px] uppercase tracking-[0.12em] text-[#fbeee0]/50">
                        <Award
                          className="h-3 w-3 shrink-0 text-[#e0341f]"
                          aria-hidden="true"
                        />
                        <span>Captain (Girls)</span>
                      </p>
                      <p className="mt-1.5 font-condensed text-base font-bold uppercase tracking-wide text-[#ffecd8]">
                        {branch.girlsCaptain}
                      </p>
                    </div>

                    <div className="border border-[#332924] bg-[#0c0908]/70 p-3.5">
                      <p className="flex items-center gap-1.5 font-helvetica text-[10px] uppercase tracking-[0.12em] text-[#fbeee0]/50">
                        <UserCheck
                          className="h-3 w-3 shrink-0 text-[#e0341f]"
                          aria-hidden="true"
                        />
                        <span>Coordinator</span>
                      </p>
                      <p className="mt-1.5 font-condensed text-base font-bold uppercase tracking-wide text-[#ffecd8]">
                        {branch.coordinator}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Links */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#332924] pt-5">
                  <div className="flex items-center gap-2 font-helvetica text-xs text-[#fbeee0]/55">
                    <Calendar
                      className="h-3.5 w-3.5 text-[#e0341f]"
                      aria-hidden="true"
                    />
                    <span>
                      {branch.liveFixtures > 0
                        ? `${branch.liveFixtures} live · `
                        : ''}
                      {branch.upcomingFixtures} upcoming fixture
                      {branch.upcomingFixtures === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      to={`/schedule?branch=${branch.code}`}
                      className="inline-flex items-center gap-1.5 border border-[#fbeee0]/25 bg-[#0c0908] px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.1em] text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:text-[#e0341f]"
                    >
                      <span>VIEW FIXTURES</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    <Link
                      to="/leaderboard"
                      className="inline-flex items-center gap-1.5 bg-white px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-[0.1em] text-[#261f1c] transition-colors hover:bg-[#ffecd8]"
                    >
                      <span>STANDINGS</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
