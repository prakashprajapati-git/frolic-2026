import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  MapPin,
  ShieldAlert,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import PageMasthead from '../components/shared/PageMasthead';
import CategoryBadge from '../components/shared/CategoryBadge';
import { sports } from '../data/sports';

const FILTER_TABS = [
  { id: 'ALL', label: 'ALL SPORTS' },
  { id: 'Boys', label: 'BOYS DIVISION' },
  { id: 'Girls', label: 'GIRLS DIVISION' },
];

const SQUAD_SPECS = {
  volleyball: '12 Players Max (6 on court + 6 subs)',
  football: '16 Players Max per Branch Squad',
  cricket: '15 Players Max (10 overs / side)',
  'tug-of-war': '8 Pullers per Round',
  basketball: '12 Players Max (5-on-5)',
  'table-tennis': 'Singles & Doubles Tie Squad',
  chess: 'Rapid Team Boards (15m + 5s)',
  badminton: '2 Singles + 1 Doubles Tie Squad',
  'shot-put': 'Up to 2 Athletes per Division',
};

export default function Events() {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedSport, setSelectedSport] = useState(null);

  const indexedSports = useMemo(
    () =>
      sports.map((sport, index) => ({
        ...sport,
        number: String(index + 1).padStart(2, '0'),
      })),
    []
  );

  const filteredSports = useMemo(() => {
    if (activeFilter === 'ALL') return indexedSports;
    return indexedSports.filter((sport) =>
      sport.categories.includes(activeFilter)
    );
  }, [activeFilter, indexedSports]);

  useEffect(() => {
    if (!selectedSport) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedSport(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedSport]);

  return (
    <div className="min-h-screen bg-[#0c0908] text-[#fbeee0]">
      <PageMasthead
        tag="ARENA DISCIPLINES"
        title="Events"
        subtitle="Nine inter-branch sports across three high-intensity days. Every point earned feeds the live Branch Championship Leaderboard."
      />

      <section
        className="mx-auto w-full max-w-[2042px]"
        style={{
          paddingLeft: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingRight: 'clamp(20px, 10.3575vw, 211.5px)',
          paddingBottom: 'clamp(64px, 6vw, 120px)',
        }}
      >
        {/* Separate Divisions Callout Banner */}
        <div className="mb-8 flex flex-col gap-3 border border-[#db1f17]/40 bg-[#171210] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-[#e0341f]"
              aria-hidden="true"
            />
            <div>
              <p className="font-condensed text-base font-bold uppercase tracking-[0.08em] text-[#ffecd8]">
                Separate Boys &amp; Girls Championships — Never Mixed
              </p>
              <p className="mt-1 font-helvetica text-xs leading-relaxed text-[#fbeee0]/70 sm:text-sm">
                <span className="font-semibold text-[#ffecd8]">
                  Chess, Volleyball, Basketball, Tug of War, and Badminton
                </span>{' '}
                (along with Table Tennis and Shot Put) feature dedicated Boys&apos;
                and Girls&apos; tournaments with independent podium points.
              </p>
            </div>
          </div>

          <span className="shrink-0 self-start border border-[#fbeee0]/15 bg-[#0c0908] px-3 py-1.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-[#fbeee0]/75 sm:self-center">
            10 / 6 / 4 Podium Pts
          </span>
        </div>

        {/* SPIRIT-Style Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter sports by division"
          className="mb-10 flex flex-wrap items-center gap-3"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            const count =
              tab.id === 'ALL'
                ? indexedSports.length
                : indexedSports.filter((s) => s.categories.includes(tab.id))
                    .length;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={`inline-flex items-center gap-2.5 border px-5 py-3 font-condensed text-sm font-bold uppercase tracking-[0.1em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8] ${
                  isActive
                    ? 'border-[#db1f17] bg-[#db1f17] text-[#ffecd8]'
                    : 'border-[#332924] bg-[#171210] text-[#fbeee0]/75 hover:border-[#fbeee0]/40 hover:text-[#ffecd8]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[11px] leading-none ${
                    isActive
                      ? 'bg-[#0c0908]/35 text-[#ffecd8]'
                      : 'bg-[#0c0908] text-[#fbeee0]/55'
                  }`}
                >
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Editorial Sports Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredSports.map((sport) => (
            <article
              key={sport.id}
              className="group flex flex-col justify-between border border-[#332924] bg-[#171210] p-6 transition-colors duration-300 hover:border-[#db1f17]"
            >
              <div>
                {/* Top Row: Number & Format */}
                <div className="flex items-center justify-between gap-3">
                  <span className="font-condensed text-4xl font-black leading-none text-[#fbeee0]/25 transition-colors group-hover:text-[#db1f17]">
                    {sport.number}
                  </span>
                  <span className="border border-[#332924] bg-[#0c0908] px-2.5 py-1 font-helvetica text-[11px] font-medium uppercase tracking-[0.12em] text-[#fbeee0]/70">
                    {sport.format}
                  </span>
                </div>

                {/* Sport Name & Category */}
                <h2 className="mt-5 font-display text-3xl uppercase leading-[0.95] text-[#ffecd8] sm:text-4xl">
                  {sport.name}
                </h2>

                <div className="mt-3">
                  <CategoryBadge categories={sport.categories} />
                </div>

                {/* Venue & Points */}
                <div className="mt-6 space-y-2.5 border-t border-[#332924] pt-4 font-helvetica text-xs text-[#fbeee0]/75">
                  <div className="flex items-center gap-2">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-[#e0341f]"
                      aria-hidden="true"
                    />
                    <span>{sport.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy
                      className="h-3.5 w-3.5 shrink-0 text-[#e0341f]"
                      aria-hidden="true"
                    />
                    <span>
                      Podium Points:{' '}
                      <strong className="font-semibold text-[#ffecd8]">
                        1st: {sport.points.first} · 2nd: {sport.points.second}{' '}
                        · 3rd: {sport.points.third}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSport(sport)}
                  className="inline-flex items-center justify-center gap-2 border border-[#fbeee0]/25 bg-[#0c0908] px-3 py-3 font-condensed text-xs font-bold uppercase tracking-[0.1em] text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:bg-[#db1f17]/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8]"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>RULES &amp; FORMAT</span>
                </button>

                <Link
                  to={`/schedule?sport=${sport.slug}`}
                  className="inline-flex items-center justify-center gap-1.5 bg-white px-3 py-3 font-condensed text-xs font-bold uppercase tracking-[0.1em] text-[#261f1c] transition-colors hover:bg-[#ffecd8]"
                >
                  <span>FIXTURES</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Rules & Format Modal */}
      {selectedSport && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sport-modal-title"
          onClick={() => setSelectedSport(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#332924] bg-[#171210] p-6 text-[#fbeee0] shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#332924] pb-5">
              <div>
                <p className="font-helvetica text-[11px] uppercase tracking-[0.16em] text-[#e0341f]">
                  // {selectedSport.number} · {selectedSport.format}
                </p>
                <h2
                  id="sport-modal-title"
                  className="mt-2 font-display text-4xl uppercase leading-none text-[#ffecd8] sm:text-5xl"
                >
                  {selectedSport.name}
                </h2>
                <div className="mt-3">
                  <CategoryBadge categories={selectedSport.categories} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSport(null)}
                aria-label="Close rules modal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#332924] bg-[#0c0908] text-[#ffecd8] transition-colors hover:border-[#db1f17] hover:text-[#db1f17] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffecd8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Key Info Strip */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="border border-[#332924] bg-[#0c0908] p-3.5">
                <p className="flex items-center gap-1.5 font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                  <Users className="h-3 w-3 text-[#e0341f]" aria-hidden="true" />
                  <span>Team Size</span>
                </p>
                <p className="mt-1.5 font-condensed text-sm font-bold uppercase text-[#ffecd8]">
                  {SQUAD_SPECS[selectedSport.id] ?? selectedSport.format}
                </p>
              </div>

              <div className="border border-[#332924] bg-[#0c0908] p-3.5">
                <p className="flex items-center gap-1.5 font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                  <MapPin
                    className="h-3 w-3 text-[#e0341f]"
                    aria-hidden="true"
                  />
                  <span>Venue</span>
                </p>
                <p className="mt-1.5 font-condensed text-sm font-bold uppercase text-[#ffecd8]">
                  {selectedSport.venue}
                </p>
              </div>

              <div className="border border-[#332924] bg-[#0c0908] p-3.5">
                <p className="flex items-center gap-1.5 font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                  <Trophy
                    className="h-3 w-3 text-[#e0341f]"
                    aria-hidden="true"
                  />
                  <span>Points</span>
                </p>
                <p className="mt-1.5 font-condensed text-sm font-bold uppercase text-[#ffecd8]">
                  1st: {selectedSport.points.first} · 2nd:{' '}
                  {selectedSport.points.second} · 3rd:{' '}
                  {selectedSport.points.third}
                </p>
              </div>
            </div>

            {/* Rules List */}
            <div className="mt-6">
              <h3 className="font-condensed text-sm font-bold uppercase tracking-[0.14em] text-[#fbeee0]/65">
                Official Match Rules
              </h3>
              <ul className="mt-3 space-y-2.5">
                {selectedSport.rules.map((rule, idx) => (
                  <li
                    key={rule}
                    className="flex items-start gap-3 border-l-2 border-[#db1f17] bg-[#0c0908]/70 px-4 py-3 font-helvetica text-sm leading-relaxed text-[#fbeee0]/85"
                  >
                    <span className="font-condensed text-sm font-black text-[#e0341f]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Coordinator Placeholder & Actions */}
            <div className="mt-6 flex flex-col gap-4 border-t border-[#332924] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                  Event Coordinator Contact
                </p>
                <p className="mt-1 font-helvetica text-xs text-[#fbeee0]/80">
                  {selectedSport.name} Convenor · FROLIC Sports Committee Desk
                </p>
              </div>

              <Link
                to={`/schedule?sport=${selectedSport.slug}`}
                onClick={() => setSelectedSport(null)}
                className="inline-flex items-center justify-center gap-2 bg-[#db1f17] px-5 py-3 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-[#ffecd8] transition-colors hover:bg-[#e0341f]"
              >
                <span>View {selectedSport.name} Fixtures</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
