import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { subscribeTeams } from '../lib/frolicDb';

gsap.registerPlugin(ScrollTrigger);

/**
 * ============================================================================
 * 1. BACKGROUND TORCH-PASSING VIDEO PATH
 * ============================================================================
 */
const HERO_VIDEO_SOURCES = [
  '/assets/media/torch-handoff-loop.mp4',
  '/assets/media/torch-handoff-loop.webm',
];

/**
 * ============================================================================
 * 2. OFFICIAL 6 SQUADS (8 RVSCET BRANCHES) + OFFICIAL JERSEY COLORS & TAGLINES
 * ============================================================================
 */
const SQUADS = [
  {
    id: 'CSE',
    name: 'Computer Science & Engineering',
    branches: ['CSE'],
    branchLabel: 'CSE',
    tagline: 'LOGICAL',
    accent: '#1d4ed8', // Dark Blue
    outline: 'rgba(37, 99, 235, 0.55)',
    badgeBg: 'rgba(29, 78, 216, 0.24)',
    badgeBorder: 'rgba(59, 130, 246, 0.65)',
    badgeText: '#60a5fa',
    watermark: 'rgba(37, 99, 235, 0.18)',
  },
  {
    id: 'ME',
    name: 'Mechanical Engineering',
    branches: ['ME'],
    branchLabel: 'ME',
    tagline: 'TORQUE',
    accent: '#dc2626', // Red
    outline: 'rgba(220, 38, 38, 0.55)',
    badgeBg: 'rgba(220, 38, 38, 0.2)',
    badgeBorder: 'rgba(239, 68, 68, 0.65)',
    badgeText: '#f87171',
    watermark: 'rgba(220, 38, 38, 0.16)',
  },
  {
    id: 'CE',
    name: 'Civil Engineering',
    branches: ['CE'],
    branchLabel: 'CE',
    tagline: 'CONCRETO',
    accent: '#9ca3af', // Gray
    outline: 'rgba(156, 163, 175, 0.5)',
    badgeBg: 'rgba(156, 163, 175, 0.18)',
    badgeBorder: 'rgba(209, 213, 219, 0.55)',
    badgeText: '#d1d5db',
    watermark: 'rgba(156, 163, 175, 0.15)',
  },
  {
    id: 'EEE',
    name: 'Electrical & Electronics Engineering',
    branches: ['EEE'],
    branchLabel: 'EEE',
    tagline: 'POWER',
    accent: '#16a34a', // Green
    outline: 'rgba(22, 163, 74, 0.55)',
    badgeBg: 'rgba(22, 163, 74, 0.2)',
    badgeBorder: 'rgba(34, 197, 94, 0.65)',
    badgeText: '#4ade80',
    watermark: 'rgba(22, 163, 74, 0.16)',
  },
  {
    id: 'ECE',
    name: 'Electronics & Communication Engg.',
    branches: ['ECE'],
    branchLabel: 'ECE',
    tagline: 'SILICON',
    accent: '#eab308', // Yellow
    outline: 'rgba(234, 179, 8, 0.55)',
    badgeBg: 'rgba(234, 179, 8, 0.18)',
    badgeBorder: 'rgba(250, 204, 21, 0.65)',
    badgeText: '#fde047',
    watermark: 'rgba(234, 179, 8, 0.15)',
  },
  {
    id: 'MCA',
    name: 'MCA · BBA · BCA Combined Squad',
    branches: ['MCA', 'BBA', 'BCA'],
    branchLabel: 'BBA · BCA · MCA',
    tagline: 'COMPILER',
    accent: '#38bdf8', // Sky Blue
    outline: 'rgba(56, 189, 248, 0.55)',
    badgeBg: 'rgba(56, 189, 248, 0.18)',
    badgeBorder: 'rgba(56, 189, 248, 0.65)',
    badgeText: '#7dd3fc',
    watermark: 'rgba(56, 189, 248, 0.16)',
  },
];

/**
 * ============================================================================
 * 3. OFFICIAL FROLIC-26 DISCIPLINES FOR ROSTER DISPLAY
 *    `rosterKey` matches ROSTER_SPORTS in src/lib/frolicDb.js 1-to-1
 * ============================================================================
 */
const ROSTER_EVENTS = [
  { id: 'cricket', rosterKey: 'Cricket', sport: 'Cricket', category: 'Main Ground', division: 'Boys', squadSize: '11 Players' },
  { id: 'football', rosterKey: 'Football', sport: 'Football', category: 'Main Ground', division: 'Boys', squadSize: '11 Players' },
  { id: 'tug-of-war', rosterKey: 'Tug of War', sport: 'Tug of War', category: 'Main Ground', division: 'Boys', squadSize: '10 Players' },
  { id: 'volleyball-boys', rosterKey: 'Volleyball (Boys)', sport: 'Volleyball', category: 'Courts', division: 'Boys', squadSize: '6 Players' },
  { id: 'volleyball-girls', rosterKey: 'Volleyball (Girls)', sport: 'Volleyball', category: 'Courts', division: 'Girls', squadSize: '6 Players' },
  { id: 'basketball-boys', rosterKey: 'Basketball (Boys)', sport: 'Basketball', category: 'Courts', division: 'Boys', squadSize: '5 Players' },
  { id: 'basketball-girls', rosterKey: 'Basketball (Girls)', sport: 'Basketball', category: 'Courts', division: 'Girls', squadSize: '5 Players' },
  { id: 'badminton-boys', rosterKey: 'Badminton Doubles (Boys)', sport: 'Badminton (Doubles)', category: 'Courts', division: 'Boys', squadSize: '2 Players' },
  { id: 'badminton-girls', rosterKey: 'Badminton Doubles (Girls)', sport: 'Badminton (Doubles)', category: 'Courts', division: 'Girls', squadSize: '2 Players' },
  { id: 'athletics-boys', rosterKey: 'Athletics (Boys)', sport: 'Athletics (100m · 400m · 4×100m Relay)', category: 'Track & Field', division: 'Boys', squadSize: 'Track Squad' },
  { id: 'athletics-girls', rosterKey: 'Athletics (Girls)', sport: 'Athletics (100m · 400m · 4×100m Relay)', category: 'Track & Field', division: 'Girls', squadSize: 'Track Squad' },
  { id: 'shot-put', rosterKey: 'Shot Put', sport: 'Shot Put', category: 'Track & Field', division: 'Boys', squadSize: 'Individual' },
  { id: 'carrom-boys', rosterKey: 'Carrom Doubles (Boys)', sport: 'Carrom (Doubles)', category: 'Indoor', division: 'Boys', squadSize: '2 Players' },
  { id: 'carrom-girls', rosterKey: 'Carrom Doubles (Girls)', sport: 'Carrom (Doubles)', category: 'Indoor', division: 'Girls', squadSize: '2 Players' },
  { id: 'chess-boys', rosterKey: 'Chess (Boys)', sport: 'Chess', category: 'Indoor', division: 'Boys', squadSize: 'Individual' },
  { id: 'chess-girls', rosterKey: 'Chess (Girls)', sport: 'Chess', category: 'Indoor', division: 'Girls', squadSize: 'Individual' },
  { id: 'tt-boys', rosterKey: 'Table Tennis (Boys)', sport: 'Table Tennis', category: 'Indoor', division: 'Boys', squadSize: 'Individual' },
  { id: 'tt-girls', rosterKey: 'Table Tennis (Girls)', sport: 'Table Tennis', category: 'Indoor', division: 'Girls', squadSize: 'Individual' },
  { id: 'face-painting', rosterKey: 'Face Painting', sport: 'Face Painting', category: 'Creative', division: 'Open', squadSize: 'Individual' },
];

export default function Teams() {
  const pageRef = useRef(null);
  const rosterSectionRef = useRef(null);
  const videoRef = useRef(null);
  const [videoIdx, setVideoIdx] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  // Real-time Firestore state (frolic/teams)
  const [liveSquads, setLiveSquads] = useState({});

  const [selectedSquadId, setSelectedSquadId] = useState('CSE');
  const [bannerHovered, setBannerHovered] = useState(false);

  const activeVideoSrc = HERO_VIDEO_SOURCES[videoIdx];

  // Subscribe to real-time teams & rosters from Firestore
  useEffect(() => {
    const unsubscribe = subscribeTeams((data) => {
      setLiveSquads(
        data.squads && typeof data.squads === 'object' ? data.squads : {},
      );
    });
    return () => unsubscribe();
  }, []);

  const publishedRosterCount = useMemo(
    () =>
      SQUADS.reduce((total, squad) => {
        const squadData = liveSquads[squad.id];
        const rosterMap = squadData?.rosters || squadData?.sports || {};
        const hasPlayers = Object.values(rosterMap).some(
          (list) => Array.isArray(list) && list.length > 0,
        );
        return total + (hasPlayers ? 1 : 0);
      }, 0),
    [liveSquads],
  );

  const selectedSquad = useMemo(
    () => SQUADS.find((s) => s.id === selectedSquadId) || SQUADS[0],
    [selectedSquadId],
  );

  const selectedRosterData = liveSquads[selectedSquad.id] || null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.teams-hero-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('.teams-section-reveal').forEach((section) => {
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

  const handleInspectRoster = (squadId) => {
    setSelectedSquadId(squadId);
    rosterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={pageRef} className="relative min-h-screen text-[#fbeee0]">
      {/* ====================================================================
          FIXED TORCH-PASSING VIDEO BACKDROP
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
          <div className="teams-hero-reveal flex flex-wrap items-center justify-between gap-4">
            <p
              className="font-helvetica font-medium uppercase text-[#e0341f]"
              style={{
                fontSize: 'clamp(11px, 0.82vw, 15px)',
                letterSpacing: '0.14em',
              }}
            >
              //EIGHT BRANCHES · SIX SQUADS · RVSCET JAMSHEDPUR
            </p>

            <div className="inline-flex items-center gap-2.5 rounded-[2px] border border-[#fbeee0]/20 bg-[#0c0908]/82 px-3.5 py-2 backdrop-blur-md">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  publishedRosterCount === SQUADS.length
                    ? 'bg-[#10b981]'
                    : 'animate-pulse bg-[#f5b942]'
                }`}
              />
              <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]">
                {publishedRosterCount === SQUADS.length
                  ? 'ALL 6 SQUAD ROSTERS VERIFIED'
                  : `ROSTERS UPDATING · ${publishedRosterCount} OF ${SQUADS.length} SUBMITTED`}
              </span>
            </div>
          </div>

          <h1
            className="teams-hero-reveal relative font-display font-black text-[#fbeee0]"
            style={{
              fontSize: 'clamp(64px, 12.2vw, 214px)',
              lineHeight: 1.02,
              letterSpacing: '-0.055em',
              marginTop: 'clamp(34px, 3.4vw, 58px)',
              textShadow: '0 14px 48px rgba(0, 0, 0, 0.6)',
            }}
          >
            Teams
          </h1>

          <p
            className="teams-hero-reveal font-helvetica uppercase text-[#fbeee0]/65"
            style={{
              fontSize: 'clamp(10px, 0.78vw, 13.5px)',
              letterSpacing: '0.14em',
              marginTop: 'clamp(22px, 2.2vw, 36px)',
            }}
          >
            LOGICAL · TORQUE · CONCRETO · POWER · SILICON · COMPILER
          </p>

          <p
            className="teams-hero-reveal max-w-[920px] font-helvetica font-normal text-[#fbeee0]"
            style={{
              fontSize: 'clamp(20px, 2.25vw, 38px)',
              lineHeight: 1.28,
              letterSpacing: '-0.015em',
              marginTop: 'clamp(24px, 2.4vw, 40px)',
            }}
          >
            Eight academic departments unite into six competing squads across Boys and Girls divisions to chase the FROLIC 2026 Overall Championship Trophy.
          </p>

          {/* 4 Metric Cards */}
          <div
            className="teams-hero-reveal grid grid-cols-2 gap-4 sm:grid-cols-4"
            style={{ marginTop: 'clamp(32px, 3.2vw, 52px)' }}
          >
            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-5 py-5 backdrop-blur-md">
              <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                BRANCHES
              </p>
              <p className="mt-3.5 font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[36px]">
                08
              </p>
              <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                All RVSCET Departments
              </p>
            </div>

            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-5 py-5 backdrop-blur-md">
              <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                OFFICIAL SQUADS
              </p>
              <p className="mt-3.5 font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[36px]">
                06
              </p>
              <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                MCA Squad (BBA · BCA · MCA)
              </p>
            </div>

            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-5 py-5 backdrop-blur-md">
              <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                DIVISIONS
              </p>
              <p className="mt-3.5 font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[36px]">
                02
              </p>
              <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                Boys &amp; Girls Combined Tally
              </p>
            </div>

            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-5 py-5 backdrop-blur-md">
              <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                ROSTER STATUS
              </p>
              <p className="mt-3.5 font-display text-[32px] font-black leading-none text-[#fde68a] sm:text-[36px]">
                {publishedRosterCount > 0
                  ? `${publishedRosterCount}/6`
                  : 'TBA'}
              </p>
              <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                {publishedRosterCount > 0
                  ? 'Squads Published Live'
                  : 'Pending Branch Submission'}
              </p>
            </div>
          </div>

          {/* Roster Notice Strip */}
          {publishedRosterCount < SQUADS.length && (
            <div
              className="teams-hero-reveal flex flex-col justify-between gap-4 rounded-[4px] border border-[#e0341f]/40 bg-[#0c0908]/84 px-6 py-5 backdrop-blur-md sm:flex-row sm:items-center"
              style={{ marginTop: 'clamp(24px, 2.4vw, 38px)' }}
            >
              <div>
                <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                  //OFFICIAL PLAYER LISTS PUBLISHING SOON
                </p>
                <p className="mt-2 font-helvetica text-[13px] leading-snug text-[#fbeee0]/80 sm:text-[14px]">
                  Verified Boys &amp; Girls Overall leads, Heads of Department, and sport-wise player rosters will appear live below as soon as each branch submits its official entry sheet to the Sports Committee.
                </p>
              </div>

              <Link
                to="/leaderboard"
                className="inline-flex shrink-0 items-center justify-center rounded-[2px] border border-[#fbeee0]/25 bg-[#0c0908]/82 px-4 py-2.5 font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0] backdrop-blur-md transition-colors hover:border-[#e0341f] hover:bg-[#e0341f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
              >
                View Points System →
              </Link>
            </div>
          )}
        </header>

        {/* SPIRIT Double Hairline Divider */}
        <div
          aria-hidden="true"
          className="h-[14px] w-full border-y border-[#fbeee0]/15"
        />

        {/* 2. SIX COMPETING SQUADS GRID */}
        <section
          aria-label="Official Competing Squads"
          className="teams-section-reveal py-[clamp(48px,5.2vw,88px)]"
        >
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                //THE SIX CONTENDERS
              </p>
              <h2
                className="mt-4 font-display font-black leading-[1.02] tracking-[-0.03em] text-[#fbeee0]"
                style={{ fontSize: 'clamp(34px, 4vw, 68px)' }}
              >
                Branch Squads
              </h2>
            </div>
            <p className="font-helvetica text-[11px] uppercase tracking-[0.14em] text-[#fbeee0]/60">
              Select any squad to inspect its sport-wise roster
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {SQUADS.map((squad, idx) => {
              const roster = liveSquads[squad.id] || {};
              const isSelected = selectedSquadId === squad.id;

              return (
                <article
                  key={squad.id}
                  className="relative flex flex-col justify-between overflow-hidden rounded-[4px] border bg-[#0c0908]/86 backdrop-blur-md transition-all duration-200"
                  style={{
                    borderColor: isSelected ? squad.accent : squad.outline,
                    boxShadow: isSelected
                      ? `0 0 0 1px ${squad.accent}, 0 18px 42px rgba(0, 0, 0, 0.55)`
                      : '0 12px 32px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  {/* Official Branch Jersey Color Top Bar */}
                  <div
                    aria-hidden="true"
                    className="h-1.5 w-full"
                    style={{ backgroundColor: squad.accent }}
                  />

                  {/* Unobstructed Official Jersey Tagline Watermark */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-5 select-none font-display font-black uppercase leading-none"
                    style={{
                      fontSize: 'clamp(48px, 4.6vw, 82px)',
                      letterSpacing: '-0.04em',
                      color: squad.watermark,
                    }}
                  >
                    {squad.tagline}
                  </span>

                  <div className="relative z-10 p-6 sm:p-7">
                    {/* Top Row: Index, Big Stylish Branch Name, Official Jersey Tagline */}
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: squad.accent }}
                        />
                        <span className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/65">
                          /0{idx + 1} · {squad.branchLabel}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-baseline gap-3.5">
                        <h3
                          className="font-display font-black uppercase text-[#fbeee0]"
                          style={{
                            fontSize: 'clamp(44px, 3.8vw, 64px)',
                            lineHeight: 0.94,
                            letterSpacing: '-0.04em',
                            textShadow: `0 6px 28px ${squad.watermark}`,
                          }}
                        >
                          {squad.id}
                        </h3>
                        <span
                          className="rounded-[2px] border px-3 py-1 font-display font-black uppercase"
                          style={{
                            fontSize: 'clamp(12px, 0.95vw, 15px)',
                            letterSpacing: '0.16em',
                            borderColor: squad.badgeBorder,
                            backgroundColor: squad.badgeBg,
                            color: squad.badgeText,
                          }}
                        >
                          {squad.tagline}
                        </span>
                      </div>

                      <p className="mt-3 font-helvetica text-[14px] font-medium text-[#fbeee0]/75">
                        {squad.name}
                      </p>
                    </div>

                    {/* Leadership Slots (Boys Overall, Girls Overall, HOD) */}
                    <div className="mt-6 grid grid-cols-1 gap-3 border-y border-[#fbeee0]/10 py-5 sm:grid-cols-3">
                      <div className="rounded-[3px] border border-[#fbeee0]/10 bg-[#0c0806]/78 px-3.5 py-3">
                        <p className="font-helvetica text-[9px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                          BOYS OVERALL
                        </p>
                        <p className="mt-1.5 font-helvetica text-[13px] font-semibold text-[#fbeee0]/85">
                          {roster.boysOverall || 'To Be Announced'}
                        </p>
                      </div>

                      <div className="rounded-[3px] border border-[#fbeee0]/10 bg-[#0c0806]/78 px-3.5 py-3">
                        <p className="font-helvetica text-[9px] font-semibold uppercase tracking-[0.14em] text-[#fde68a]">
                          GIRLS OVERALL
                        </p>
                        <p className="mt-1.5 font-helvetica text-[13px] font-semibold text-[#fbeee0]/85">
                          {roster.girlsOverall || 'To Be Announced'}
                        </p>
                      </div>

                      <div className="rounded-[3px] border border-[#fbeee0]/10 bg-[#0c0806]/78 px-3.5 py-3">
                        <p className="font-helvetica text-[9px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/55">
                          HOD
                        </p>
                        <p className="mt-1.5 font-helvetica text-[13px] font-semibold text-[#fbeee0]/85">
                          {roster.hod || 'To Be Announced'}
                        </p>
                      </div>
                    </div>

                    {/* Divisions & Actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-[2px] border border-[#fbeee0]/20 bg-[#fbeee0]/10 px-2.5 py-1 font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/85">
                          Boys Squad
                        </span>
                        <span className="rounded-[2px] border border-[#f5b942]/35 bg-[#f5b942]/10 px-2.5 py-1 font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fde68a]">
                          Girls Squad
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          data-active={isSelected ? 'true' : 'false'}
                          onClick={() => handleInspectRoster(squad.id)}
                          className="frolic-glass-pill font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                        >
                          {isSelected ? 'Viewing Roster ↓' : 'Inspect Roster ↓'}
                        </button>

                        <Link
                          to="/leaderboard"
                          className="inline-flex items-center justify-center rounded-[2px] border border-[#fbeee0]/20 bg-[#0c0806]/80 px-3.5 py-2 font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/85 transition-colors hover:border-[#fbeee0]/45 hover:text-[#fbeee0]"
                        >
                          Standings →
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. INTERACTIVE SPORT-WISE ROSTER EXPLORER (ALL DIVISIONS BY DEFAULT) */}
        <section
          ref={rosterSectionRef}
          aria-label="Sport-Wise Squad Roster Explorer"
          className="teams-section-reveal border-t border-[#fbeee0]/15 py-[clamp(48px,5.2vw,88px)]"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p
                className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: selectedSquad.badgeText }}
              >
                //SPORT-BY-SPORT LINEUPS · {selectedSquad.tagline}
              </p>
              <div className="mt-4 flex flex-wrap items-baseline gap-4">
                <h2
                  className="font-display font-black leading-[1.02] tracking-[-0.03em] text-[#fbeee0]"
                  style={{ fontSize: 'clamp(34px, 4vw, 68px)' }}
                >
                  {selectedSquad.id} Roster
                </h2>
                <span
                  className="rounded-[2px] border px-3 py-1 font-display font-black uppercase"
                  style={{
                    fontSize: 'clamp(14px, 1.15vw, 18px)',
                    letterSpacing: '0.16em',
                    borderColor: selectedSquad.badgeBorder,
                    backgroundColor: selectedSquad.badgeBg,
                    color: selectedSquad.badgeText,
                  }}
                >
                  {selectedSquad.tagline}
                </span>
              </div>
              <p className="mt-3 font-helvetica text-[14px] text-[#fbeee0]/70">
                {selectedSquad.name} ({selectedSquad.branchLabel}) · All FROLIC 2026 Disciplines
              </p>
            </div>
          </div>

          {/* Squad Switcher Strip */}
          <div className="mt-6 flex flex-wrap gap-2">
            {SQUADS.map((squad) => (
              <button
                key={squad.id}
                type="button"
                data-active={selectedSquadId === squad.id ? 'true' : 'false'}
                onClick={() => setSelectedSquadId(squad.id)}
                className="frolic-glass-pill font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
              >
                {squad.id} · {squad.tagline}
              </button>
            ))}
          </div>

          {/* Sport Roster Cards Grid */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROSTER_EVENTS.map((ev) => {
              const players =
                selectedRosterData?.rosters?.[ev.rosterKey] ||
                selectedRosterData?.sports?.[ev.id] ||
                [];

              return (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between rounded-[4px] border bg-[#0c0908]/84 p-5 backdrop-blur-md"
                  style={{ borderColor: `${selectedSquad.accent}40` }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                        {ev.category}
                      </span>
                      <span
                        className={`rounded-[2px] border px-2 py-0.5 font-helvetica text-[9px] font-semibold uppercase tracking-[0.12em] ${
                          ev.division === 'Girls'
                            ? 'border-[#f5b942]/45 bg-[#f5b942]/15 text-[#fde68a]'
                            : 'border-[#fbeee0]/20 bg-[#fbeee0]/10 text-[#fbeee0]/80'
                        }`}
                      >
                        {ev.division} · {ev.squadSize}
                      </span>
                    </div>

                    <h3
                      className="mt-3 font-display font-black leading-tight text-[#fbeee0]"
                      style={{ fontSize: 'clamp(20px, 1.4vw, 24px)' }}
                    >
                      {ev.sport}
                    </h3>

                    {players.length > 0 ? (
                      <ul className="mt-4 space-y-1.5 border-t border-[#fbeee0]/10 pt-3.5 font-helvetica text-[13px] text-[#fbeee0]/85">
                        {players.map((playerName, i) => (
                          <li
                            key={`${ev.id}-${playerName}-${i}`}
                            className="flex items-center gap-2"
                          >
                            <span className="w-5 font-helvetica text-[10px] font-semibold text-[#e0341f]">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span>{playerName}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="mt-4 border-t border-[#fbeee0]/10 pt-3.5">
                        <p className="font-helvetica text-[12px] leading-relaxed text-[#fbeee0]/55">
                          Official {selectedSquad.id} ({selectedSquad.tagline}){' '}
                          {ev.division === 'Open' ? '' : `${ev.division} `}
                          player list will be updated here once confirmed by the branch overall lead.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 4. CLIMAX BANNER */}
      <section
        aria-label="Open FROLIC 2026 Live Center"
        className="teams-section-reveal relative z-10 border-t border-[#fbeee0]/15 bg-[#0c0908]/45 pt-[clamp(48px,5.8vw,96px)] pb-[clamp(44px,5vw,84px)] backdrop-blur-sm"
      >
        <div
          className="mx-auto w-full max-w-[1960px]"
          style={{ paddingInline: 'clamp(20px, 4.6vw, 94px)' }}
        >
          <div className="flex justify-center">
            <Link
              to="/live"
              aria-label="Open FROLIC 2026 Live Center"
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
                SQUADS@THEARENA
              </span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-helvetica text-[11px] font-medium uppercase tracking-[0.14em] text-[#fbeee0]/65 sm:text-[12px]">
            <Link
              to="/live"
              className="transition-colors hover:text-[#fbeee0]"
            >
              Live Broadcast Center →
            </Link>
            <span aria-hidden="true" className="text-[#e0341f]/60">
              ✦
            </span>
            <Link
              to="/leaderboard"
              className="transition-colors hover:text-[#fbeee0]"
            >
              Championship Leaderboard →
            </Link>
            <span aria-hidden="true" className="text-[#e0341f]/60">
              ✦
            </span>
            <Link
              to="/schedule"
              className="transition-colors hover:text-[#fbeee0]"
            >
              3-Day Schedule →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}