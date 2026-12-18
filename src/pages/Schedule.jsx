import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { subscribeSchedule } from '../lib/frolicDb';

gsap.registerPlugin(ScrollTrigger);

/**
 * ============================================================================
 * 1. BACKGROUND TORCH-PASSING VIDEO PATH
 * ----------------------------------------------------------------------------
 * Points directly to public/assets/media/torch-handoff-loop
 * ============================================================================
 */
const HERO_VIDEO_SOURCES = [
  '/assets/media/torch-handoff-loop.mp4',
  '/assets/media/torch-handoff-loop.webm',
];

/**
 * ============================================================================
 * 2. OFFICIAL FESTIVAL DAYS & 6 SQUADS (COLORS MATCHING TEAMS & LEADERBOARD)
 * ============================================================================
 */
const DAYS = [
  {
    id: 'day-1',
    index: '01',
    shortLabel: 'Day 01',
    dateLabel: 'Mon · 21 Dec 2026',
  },
  {
    id: 'day-2',
    index: '02',
    shortLabel: 'Day 02',
    dateLabel: 'Tue · 22 Dec 2026',
  },
  {
    id: 'day-3',
    index: '03',
    shortLabel: 'Day 03',
    dateLabel: 'Wed · 23 Dec 2026',
  },
];

const SQUADS = ['ALL', 'CSE', 'ME', 'CE', 'EEE', 'ECE', 'MCA'];

const SQUAD_COLORS = {
  CSE: '#1d4ed8', // Dark Blue
  ME: '#dc2626',  // Red
  CE: '#9ca3af',  // Gray
  EEE: '#16a34a', // Green
  ECE: '#eab308', // Yellow
  MCA: '#38bdf8', // Sky Blue
};

/**
 * ============================================================================
 * 3. CAMPUS VENUE DIRECTORY (No guessed/hardcoded dates)
 * ============================================================================
 */
const VENUE_DIRECTORY = [
  {
    sport: 'Cricket',
    zone: 'Main Ground',
    venue: 'Main Ground Pitch',
    division: '',
  },
  {
    sport: 'Football',
    zone: 'Main Ground',
    venue: 'Main Ground Turf',
    division: '',
  },
  {
    sport: 'Tug of War',
    zone: 'Main Ground',
    venue: 'Main Ground Center',
    division: '',
  },
  {
    sport: 'Basketball',
    zone: 'Courts',
    venue: 'Basketball Court',
    division: 'Boys & Girls',
  },
  {
    sport: 'Volleyball',
    zone: 'Courts',
    venue: 'Volleyball Court',
    division: 'Boys & Girls',
  },
  {
    sport: 'Badminton (Doubles)',
    zone: 'Courts',
    venue: 'Badminton Court',
    division: 'Boys & Girls · 2v2 Doubles',
  },
  {
    sport: 'Athletics (100m · 400m · 4×100m Relay)',
    zone: 'Track & Field',
    venue: 'Campus Track',
    division: 'Boys & Girls · 1st / 2nd / 3rd',
  },
  {
    sport: 'Shot Put',
    zone: 'Track & Field',
    venue: 'Throwing Circle',
    division: "Men's / Open · 1st / 2nd / 3rd",
  },
  {
    sport: 'Chess',
    zone: 'Indoor',
    venue: 'Indoor Hall',
    division: 'Boys & Girls',
  },
  {
    sport: 'Carrom (Doubles)',
    zone: 'Indoor',
    venue: 'Common Room',
    division: 'Boys & Girls · 2v2 Doubles',
  },
  {
    sport: 'Table Tennis',
    zone: 'Indoor',
    venue: 'TT Arena',
    division: 'Boys & Girls',
  },
  {
    sport: 'Face Painting',
    zone: 'Creative',
    venue: 'Fine Arts / Student Activity Zone',
    division: 'Open · 1st / 2nd / 3rd',
  },
];

const VENUE_ZONES = [
  'All Zones',
  'Main Ground',
  'Courts',
  'Track & Field',
  'Indoor',
  'Creative',
];

export default function Schedule() {
  const pageRef = useRef(null);
  const videoRef = useRef(null);
  const [videoIdx, setVideoIdx] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  // Real-time Firestore state (frolic/schedule)
  const [fixtures, setFixtures] = useState([]);

  const [activeDay, setActiveDay] = useState('day-1');
  const [activeZone, setActiveZone] = useState('All Zones');
  const [selectedSport, setSelectedSport] = useState('ALL');
  const [selectedSquad, setSelectedSquad] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [bannerHovered, setBannerHovered] = useState(false);

  const activeVideoSrc = HERO_VIDEO_SOURCES[videoIdx];
  const hasFixtures = fixtures.length > 0;

  // Subscribe to real-time schedule updates from Firestore
  useEffect(() => {
    const unsubscribe = subscribeSchedule((data) => {
      setFixtures(Array.isArray(data.fixtures) ? data.fixtures : []);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Ensure muted autoplay kicks in reliably whenever source changes
  useEffect(() => {
    const el = videoRef.current;
    if (!el || videoFailed) return;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, [activeVideoSrc, videoFailed]);

  const handleVideoError = () => {
    if (videoIdx < HERO_VIDEO_SOURCES.length - 1) {
      setVideoIdx((prev) => prev + 1);
    } else {
      setVideoFailed(true);
    }
  };

  // GSAP entrance animations
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.schedule-hero-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('.schedule-section-reveal').forEach((section) => {
        gsap.from(section, {
          y: 32,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const currentDayMeta = DAYS.find((d) => d.id === activeDay) || DAYS[0];

  const filteredVenues = useMemo(() => {
    if (activeZone === 'All Zones') return VENUE_DIRECTORY;
    return VENUE_DIRECTORY.filter((item) => item.zone === activeZone);
  }, [activeZone]);

  const availableSports = useMemo(() => {
    const unique = new Set(fixtures.map((m) => m.sport).filter(Boolean));
    return ['ALL', ...Array.from(unique)];
  }, [fixtures]);

  const effectiveSport = availableSports.includes(selectedSport)
    ? selectedSport
    : 'ALL';

  const filteredFixtures = useMemo(() => {
    return fixtures.filter((match) => {
      if (match.day !== activeDay) return false;
      if (effectiveSport !== 'ALL' && match.sport !== effectiveSport) return false;
      if (
        selectedSquad !== 'ALL' &&
        match.teamA !== selectedSquad &&
        match.teamB !== selectedSquad
      ) {
        return false;
      }
      if (selectedStatus !== 'ALL' && match.status !== selectedStatus) {
        return false;
      }
      return true;
    });
  }, [fixtures, activeDay, effectiveSport, selectedSquad, selectedStatus]);

  return (
    <div ref={pageRef} className="relative min-h-screen text-[#fbeee0]">
      {/* ====================================================================
          FIXED TORCH-PASSING VIDEO BACKDROP
          Stays locked while scrolling; Footer (z-20) rises cleanly over it.
         ==================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0c0908]"
      >
        {!videoFailed && (
          <video
            key={activeVideoSrc}
            ref={videoRef}
            src={activeVideoSrc}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onError={handleVideoError}
            className="h-full w-full scale-[1.03] object-cover object-center opacity-90"
          />
        )}

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(12, 9, 8, 0.58) 0%, rgba(12, 9, 8, 0.36) 42%, rgba(12, 9, 8, 0.5) 78%, rgba(12, 9, 8, 0.84) 100%)',
          }}
        />
      </div>

      {/* ====================================================================
          FOREGROUND FROSTED EDITORIAL CONTENT
         ==================================================================== */}
      <div
        className="relative z-10 mx-auto w-full max-w-[1960px]"
        style={{
          paddingInline: 'clamp(20px, 4.6vw, 94px)',
          paddingTop: 'clamp(92px, 8vw, 144px)',
        }}
      >
        {/* 1. HERO HEADER */}
        <header style={{ paddingBottom: 'clamp(44px, 4.8vw, 80px)' }}>
          <div className="schedule-hero-reveal flex flex-wrap items-center justify-between gap-4">
            <p
              className="font-helvetica font-medium uppercase text-[#e0341f]"
              style={{
                fontSize: 'clamp(11px, 0.82vw, 15px)',
                letterSpacing: '0.14em',
              }}
            >
              //THE 3-DAY TIMETABLE · RVSCET JAMSHEDPUR
            </p>

            <div className="inline-flex items-center gap-2.5 rounded-[2px] border border-[#fbeee0]/20 bg-[#0c0908]/82 px-3.5 py-2 backdrop-blur-md">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  hasFixtures
                    ? 'bg-[#10b981]'
                    : 'animate-pulse bg-[#f5b942]'
                }`}
              />
              <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]">
                {hasFixtures
                  ? `OFFICIAL SCHEDULE · ${fixtures.length} ${fixtures.length === 1 ? 'FIXTURE' : 'FIXTURES'}`
                  : 'FIXTURES STANDBY · DRAWS PENDING'}
              </span>
            </div>
          </div>

          <h1
            className="schedule-hero-reveal relative font-display font-black text-[#fbeee0]"
            style={{
              fontSize: 'clamp(64px, 12.2vw, 214px)',
              lineHeight: 1.02,
              letterSpacing: '-0.055em',
              marginTop: 'clamp(34px, 3.4vw, 58px)',
              textShadow: '0 14px 48px rgba(0, 0, 0, 0.6)',
            }}
          >
            Schedule
          </h1>

          <p
            className="schedule-hero-reveal font-helvetica uppercase text-[#fbeee0]/65"
            style={{
              fontSize: 'clamp(10px, 0.78vw, 13.5px)',
              letterSpacing: '0.14em',
              marginTop: 'clamp(22px, 2.2vw, 36px)',
            }}
          >
            21 – 23 DECEMBER 2026 · THREE DAYS · EIGHT BRANCHES · SIX SQUADS
          </p>

          <p
            className="schedule-hero-reveal max-w-[920px] font-helvetica font-normal text-[#fbeee0]"
            style={{
              fontSize: 'clamp(20px, 2.3vw, 40px)',
              lineHeight: 1.28,
              letterSpacing: '-0.015em',
              marginTop: 'clamp(24px, 2.4vw, 40px)',
            }}
          >
            {hasFixtures
              ? 'Every kickoff, court tie, track heat, and championship final across three days of FROLIC 2026 — filter by day, sport, or your branch squad.'
              : 'Official match draws and exact kickoff timings are currently being finalized by the Sports Committee and will go live right here as soon as they are released.'}
          </p>

          {/* Status Strip */}
          {!hasFixtures && (
            <div
              className="schedule-hero-reveal flex flex-col justify-between gap-4 rounded-[4px] border border-[#e0341f]/40 bg-[#0c0908]/84 px-6 py-5 backdrop-blur-md sm:flex-row sm:items-center"
              style={{ marginTop: 'clamp(30px, 3vw, 48px)' }}
            >
              <div className="flex items-start gap-3.5 sm:items-center">
                <span
                  aria-hidden="true"
                  className="mt-1.5 inline-block h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-[#e0341f] sm:mt-0"
                />
                <div>
                  <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                    //MATCH SCHEDULE PUBLISHING SOON
                  </p>
                  <p className="mt-2 font-helvetica text-[13px] leading-snug text-[#fbeee0]/80 sm:text-[14px]">
                    Day-by-day match pairings, reporting times, and court assignments will appear automatically below once the RVSCET Sports Committee locks the draws.
                  </p>
                </div>
              </div>

              <Link
                to="/events"
                className="inline-flex shrink-0 items-center justify-center rounded-[2px] border border-[#fbeee0]/25 bg-[#0c0908]/82 px-4 py-2.5 font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0] backdrop-blur-md transition-colors hover:border-[#e0341f] hover:bg-[#e0341f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
              >
                Explore Arena Lineup →
              </Link>
            </div>
          )}
        </header>

        {/* SPIRIT Double Hairline Divider */}
        <div
          aria-hidden="true"
          className="h-[14px] w-full border-y border-[#fbeee0]/15"
        />

        {/* 2. INTERACTIVE 3-DAY TABS + SCHEDULE BODY */}
        <section
          aria-label="Festival Day Schedule"
          className="schedule-section-reveal py-[clamp(48px,5.2vw,88px)]"
        >
          {/* Day Switcher Bar */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {DAYS.map((day) => {
              const isSelected = activeDay === day.id;
              const dayCount = fixtures.filter((f) => f.day === day.id).length;

              return (
                <button
                  key={day.id}
                  type="button"
                  data-active={isSelected ? 'true' : 'false'}
                  onClick={() => setActiveDay(day.id)}
                  className="frolic-glass-card group flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] ${
                        isSelected ? 'text-[#e0341f]' : 'text-[#fbeee0]/55'
                      }`}
                    >
                      /{day.index} · {day.shortLabel}
                    </span>

                    <span
                      className={`rounded-[2px] px-2.5 py-0.5 font-helvetica text-[10px] font-semibold uppercase tracking-[0.1em] ${
                        isSelected
                          ? 'bg-[#e0341f] text-[#fbeee0]'
                          : 'bg-[#fbeee0]/10 text-[#fbeee0]/70'
                      }`}
                    >
                      {hasFixtures
                        ? `${dayCount} ${dayCount === 1 ? 'Match' : 'Matches'}`
                        : 'TBA'}
                    </span>
                  </div>

                  <p className="mt-4 font-display text-[24px] font-black leading-none tracking-[-0.02em] text-[#fbeee0] sm:text-[28px]">
                    {day.dateLabel}
                  </p>
                  <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/60">
                    {hasFixtures
                      ? `${dayCount} scheduled ${dayCount === 1 ? 'fixture' : 'fixtures'}`
                      : 'Match timings to be announced'}
                  </p>
                </button>
              );
            })}
          </div>

          {/* STANDBY VIEW (Until fixtures are published in Admin) */}
          {!hasFixtures ? (
            <div className="mt-10 rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/84 px-6 py-14 text-center backdrop-blur-md sm:px-12">
              <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0341f]">
                //{currentDayMeta.shortLabel} · {currentDayMeta.dateLabel}
              </p>
              <h2
                className="mt-5 font-display font-black uppercase leading-[1.04] tracking-[-0.03em] text-[#fbeee0]"
                style={{ fontSize: 'clamp(28px, 3.6vw, 54px)' }}
              >
                Fixtures Publishing Soon
              </h2>
              <p className="mx-auto mt-4 max-w-[58ch] font-helvetica text-[14px] leading-[1.68] text-[#fbeee0]/75 sm:text-[15px]">
                No matches have been locked for {currentDayMeta.shortLabel} ({currentDayMeta.dateLabel}) yet. As soon as the official draw sheet is released, every fixture, venue, and kickoff time will appear here live with branch and sport filters.
              </p>
            </div>
          ) : (
            /* LIVE MATCHDAY FIXTURES ENGINE (Activates automatically once fixtures exist) */
            <div className="mt-10">
              {/* Filter Bar */}
              <div className="flex flex-col gap-4 rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/84 p-4 backdrop-blur-md sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                {/* Squad Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/55">
                    SQUAD:
                  </span>
                  {SQUADS.map((squad) => (
                    <button
                      key={squad}
                      type="button"
                      data-active={selectedSquad === squad ? 'true' : 'false'}
                      onClick={() => setSelectedSquad(squad)}
                      className="frolic-glass-pill font-helvetica text-[11px] font-semibold uppercase tracking-[0.1em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                    >
                      {squad}
                    </button>
                  ))}
                </div>

                {/* Sport & Status Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label="Filter by sport"
                    value={effectiveSport}
                    onChange={(e) => setSelectedSport(e.target.value)}
                    className="rounded-[2px] border border-[#fbeee0]/20 bg-[#0c0908]/85 px-3 py-1.5 font-helvetica text-[11px] font-semibold uppercase tracking-[0.1em] text-[#fbeee0] focus:border-[#e0341f] focus:outline-none"
                  >
                    {availableSports.map((sport) => (
                      <option key={sport} value={sport}>
                        {sport === 'ALL' ? 'All Sports' : sport}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5">
                    {['ALL', 'LIVE', 'UPCOMING', 'FT'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        data-active={selectedStatus === st ? 'true' : 'false'}
                        onClick={() => setSelectedStatus(st)}
                        className="frolic-glass-pill font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fixtures List */}
              {filteredFixtures.length === 0 ? (
                <div className="mt-6 rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/84 px-6 py-12 text-center backdrop-blur-md">
                  <p className="font-display text-[22px] font-bold text-[#fbeee0]">
                    No fixtures match your current filters.
                  </p>
                  <p className="mt-2.5 font-helvetica text-[13px] text-[#fbeee0]/65">
                    Reset the squad, sport, or status filter to view all scheduled matches for {currentDayMeta.shortLabel}.
                  </p>
                </div>
              ) : (
                <div className="mt-6 divide-y divide-[#fbeee0]/10 overflow-hidden rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/84 backdrop-blur-md">
                  {filteredFixtures.map((match) => (
                    <div
                      key={match.id}
                      className="grid grid-cols-1 items-center gap-4 px-5 py-5 transition-colors hover:bg-[#1a100d]/70 sm:px-6 lg:grid-cols-12"
                    >
                      <div className="flex items-center gap-3 lg:col-span-3">
                        <span className="font-display text-[20px] font-black text-[#fbeee0]">
                          {match.time}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            match.status === 'LIVE'
                              ? 'bg-[#e0341f] text-[#fbeee0]'
                              : match.status === 'FT'
                                ? 'bg-[#fbeee0]/15 text-[#fbeee0]/80'
                                : 'border border-[#fbeee0]/20 text-[#fbeee0]/75'
                          }`}
                        >
                          {match.status === 'LIVE' && (
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#fbeee0]" />
                          )}
                          {match.status}
                        </span>
                      </div>

                      <div className="lg:col-span-3">
                        <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em] text-[#e0341f]">
                          {match.division
                            ? `${match.sport} · ${match.division}`
                            : match.sport}
                        </p>
                        <p className="mt-1 font-helvetica text-[13px] text-[#fbeee0]/65">
                          {match.round} · {match.venue}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end">
                        <span className="inline-flex items-center gap-2 font-display text-[22px] font-black text-[#fbeee0]">
                          {SQUAD_COLORS[match.teamA] && (
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: SQUAD_COLORS[match.teamA] }}
                            />
                          )}
                          {match.teamA}
                        </span>
                        <span className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                          VS
                        </span>
                        <span className="inline-flex items-center gap-2 font-display text-[22px] font-black text-[#fbeee0]">
                          {SQUAD_COLORS[match.teamB] && (
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: SQUAD_COLORS[match.teamB] }}
                            />
                          )}
                          {match.teamB}
                        </span>
                        {match.score && (
                          <span className="ml-2 rounded-[2px] border border-[#fbeee0]/15 bg-[#0c0806]/80 px-2.5 py-1 font-helvetica text-[12px] font-medium text-[#fbeee0]/85">
                            {match.score}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 3. CAMPUS VENUE & REPORTING DIRECTORY */}
        <section
          aria-label="Campus Venue Directory"
          className="schedule-section-reveal border-t border-[#fbeee0]/15 py-[clamp(48px,5.2vw,88px)]"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                //REPORTING GROUNDS &amp; COURTS
              </p>
              <h2
                className="mt-4 font-display font-black leading-[1.02] tracking-[-0.03em] text-[#fbeee0]"
                style={{ fontSize: 'clamp(34px, 4vw, 68px)' }}
              >
                Venue Directory
              </h2>
            </div>

            {/* Zone Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {VENUE_ZONES.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  data-active={activeZone === zone ? 'true' : 'false'}
                  onClick={() => setActiveZone(zone)}
                  className="frolic-glass-pill font-helvetica text-[11px] font-medium uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                >
                  {zone}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredVenues.map((item) => (
              <div
                key={item.sport}
                className="flex flex-col justify-between rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 p-5 backdrop-blur-md transition-colors duration-200 hover:border-[#e0341f]/60 hover:bg-[#1a100d]/90"
              >
                <div>
                  <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                    {item.zone}
                  </span>

                  <h3
                    className="mt-3 font-display font-black leading-tight text-[#fbeee0]"
                    style={{ fontSize: 'clamp(19px, 1.35vw, 23px)' }}
                  >
                    {item.sport}
                  </h3>

                  <p className="mt-2 font-helvetica text-[13px] font-medium text-[#fbeee0]/80">
                    {item.venue}
                  </p>
                </div>

                {item.division && (
                  <div className="mt-5 border-t border-[#fbeee0]/10 pt-3">
                    <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/60">
                      Division:{' '}
                      <span className="text-[#fbeee0]">{item.division}</span>
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 4. CLIMAX BANNER — Fitted Cleanly Inside Page Margins */}
      <section
        aria-label="Track the FROLIC 2026 Leaderboard"
        className="schedule-section-reveal relative z-10 border-t border-[#fbeee0]/15 bg-[#0c0908]/45 pt-[clamp(48px,5.8vw,96px)] pb-[clamp(44px,5vw,84px)] backdrop-blur-sm"
      >
        <div
          className="mx-auto w-full max-w-[1960px]"
          style={{ paddingInline: 'clamp(20px, 4.6vw, 94px)' }}
        >
          <div className="flex justify-center">
            <Link
              to="/leaderboard"
              aria-label="Track live standings on the FROLIC 2026 Leaderboard"
              onMouseEnter={() => setBannerHovered(true)}
              onMouseLeave={() => setBannerHovered(false)}
              onFocus={() => setBannerHovered(true)}
              onBlur={() => setBannerHovered(false)}
              className="relative z-10 inline-block max-w-full cursor-pointer text-center focus:outline-none"
            >
              <span
                className="block whitespace-nowrap font-display font-black uppercase leading-[0.88]"
                style={{
                  fontSize: 'clamp(22px, 7.2vw, 138px)',
                  letterSpacing: '-0.04em',
                  color: bannerHovered ? '#fbeee0' : '#e0341f',
                  transition: 'color 280ms ease',
                }}
              >
                TRACK@THEBOARD
              </span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-helvetica text-[11px] font-medium uppercase tracking-[0.14em] text-[#fbeee0]/65 sm:text-[12px]">
            <Link
              to="/events"
              className="transition-colors hover:text-[#fbeee0]"
            >
              All Arena Chapters →
            </Link>
            <span aria-hidden="true" className="text-[#e0341f]/60">
              ✦
            </span>
            <Link
              to="/leaderboard"
              className="transition-colors hover:text-[#fbeee0]"
            >
              Live Leaderboard →
            </Link>
            <span aria-hidden="true" className="text-[#e0341f]/60">
              ✦
            </span>
            <Link
              to="/teams"
              className="transition-colors hover:text-[#fbeee0]"
            >
              8 Branches · 6 Squads →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}