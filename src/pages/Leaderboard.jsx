import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { OFFICIAL_EVENTS, subscribeLeaderboard } from '../lib/frolicDb';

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
 * 2. OFFICIAL 6 SQUADS (8 BRANCHES) + OFFICIAL JERSEY COLORS & TAGLINES
 * ============================================================================
 */
const SQUADS = [
  {
    id: 'CSE',
    name: 'Computer Science & Engg.',
    branches: 'CSE',
    tagline: 'LOGICAL',
    accent: '#1d4ed8', // Dark Blue
    badgeBg: 'rgba(29, 78, 216, 0.24)',
    badgeBorder: 'rgba(59, 130, 246, 0.65)',
    badgeText: '#60a5fa',
    watermark: 'rgba(37, 99, 235, 0.16)',
  },
  {
    id: 'ME',
    name: 'Mechanical Engineering',
    branches: 'ME',
    tagline: 'TORQUE',
    accent: '#dc2626', // Red
    badgeBg: 'rgba(220, 38, 38, 0.2)',
    badgeBorder: 'rgba(239, 68, 68, 0.65)',
    badgeText: '#f87171',
    watermark: 'rgba(220, 38, 38, 0.14)',
  },
  {
    id: 'CE',
    name: 'Civil Engineering',
    branches: 'CE',
    tagline: 'CONCRETO',
    accent: '#9ca3af', // Gray
    badgeBg: 'rgba(156, 163, 175, 0.18)',
    badgeBorder: 'rgba(209, 213, 219, 0.55)',
    badgeText: '#d1d5db',
    watermark: 'rgba(156, 163, 175, 0.14)',
  },
  {
    id: 'EEE',
    name: 'Electrical & Electronics',
    branches: 'EEE',
    tagline: 'POWER',
    accent: '#16a34a', // Green
    badgeBg: 'rgba(22, 163, 74, 0.2)',
    badgeBorder: 'rgba(34, 197, 94, 0.65)',
    badgeText: '#4ade80',
    watermark: 'rgba(22, 163, 74, 0.14)',
  },
  {
    id: 'ECE',
    name: 'Electronics & Comm.',
    branches: 'ECE',
    tagline: 'SILICON',
    accent: '#eab308', // Yellow
    badgeBg: 'rgba(234, 179, 8, 0.18)',
    badgeBorder: 'rgba(250, 204, 21, 0.65)',
    badgeText: '#fde047',
    watermark: 'rgba(234, 179, 8, 0.14)',
  },
  {
    id: 'MCA',
    name: 'MCA · BBA · BCA Combined Squad',
    branches: 'BBA · BCA · MCA',
    tagline: 'COMPILER',
    accent: '#38bdf8', // Sky Blue
    badgeBg: 'rgba(56, 189, 248, 0.18)',
    badgeBorder: 'rgba(56, 189, 248, 0.65)',
    badgeText: '#7dd3fc',
    watermark: 'rgba(56, 189, 248, 0.14)',
  },
];

// Used ONLY when clicking the optional "Preview Live Podium" button before kickoff
const SAMPLE_PREVIEW_RESULTS = [
  { eventId: 'cricket-open', first: 'CSE', second: 'ME' },
  { eventId: 'football-open', first: 'ME', second: 'CSE' },
  { eventId: 'tug-of-war-open', first: 'CE', second: 'ME' },
  { eventId: 'volleyball-boys', first: 'CSE', second: 'EEE' },
  { eventId: 'volleyball-girls', first: 'MCA', second: 'CSE' },
  { eventId: 'basketball-boys', first: 'ECE', second: 'CSE' },
  { eventId: 'basketball-girls', first: 'CSE', second: 'ECE' },
  { eventId: 'badminton-girls', first: 'CSE', second: 'MCA' },
  { eventId: 'chess-boys', first: 'CSE', second: 'EEE' },
  { eventId: 'athletics-relay-boys', first: 'ME', second: 'CE', third: 'CSE' },
  { eventId: 'athletics-relay-girls', first: 'MCA', second: 'ECE', third: 'CSE' },
  { eventId: 'athletics-400m-boys', first: 'ECE', second: 'CSE', third: 'ME' },
  { eventId: 'athletics-400m-girls', first: 'CSE', second: 'MCA', third: 'ECE' },
  { eventId: 'shot-put-open', first: 'ME', second: 'CE', third: 'EEE' },
  { eventId: 'face-painting-open', first: 'MCA', second: 'ECE', third: 'CE' },
];

// Official 14-Row Point System Reference Table (RVSCET Sports Committee)
const SCORING_GUIDE_ROWS = [
  { sport: 'Cricket', category: 'Main Ground', division: "Men's / Open", players: 11, hasThird: false },
  { sport: 'Football', category: 'Main Ground', division: "Men's / Open", players: 11, hasThird: false },
  { sport: 'Tug of War', category: 'Main Ground', division: "Men's / Open", players: 10, hasThird: false },
  { sport: 'Volleyball', category: 'Courts', division: 'Boys & Girls', players: 6, hasThird: false },
  { sport: 'Basketball', category: 'Courts', division: 'Boys & Girls', players: 5, hasThird: false },
  { sport: 'Badminton (Doubles)', category: 'Courts', division: 'Boys & Girls', players: 2, hasThird: false },
  { sport: 'Carrom (Doubles)', category: 'Indoor', division: 'Boys & Girls', players: 2, hasThird: false },
  { sport: 'Chess', category: 'Indoor', division: 'Boys & Girls', players: 1, hasThird: false },
  { sport: 'Table Tennis', category: 'Indoor', division: 'Boys & Girls', players: 1, hasThird: false },
  { sport: 'Athletics (4×100m Relay)', category: 'Track & Field', division: 'Boys & Girls', players: 4, hasThird: true },
  { sport: 'Athletics (100m)', category: 'Track & Field', division: 'Boys & Girls', players: 1, hasThird: true },
  { sport: 'Athletics (400m)', category: 'Track & Field', division: 'Boys & Girls', players: 1, hasThird: true },
  { sport: 'Shot Put', category: 'Track & Field', division: "Men's / Open", players: 1, hasThird: true },
  { sport: 'Face Painting', category: 'Creative', division: 'Open', players: 1, hasThird: true },
];

const PLACEMENT_MULTIPLIERS = {
  gold: 4,
  silver: 2,
  bronze: 1,
};

const DIVISION_FILTERS = ['ALL', 'Boys', 'Girls'];
const GUIDE_CATEGORIES = ['All', 'Main Ground', 'Courts', 'Track & Field', 'Indoor', 'Creative'];

function computeStandings(results, divisionFilter) {
  const eventMap = new Map(OFFICIAL_EVENTS.map((ev) => [ev.id, ev]));

  const stats = SQUADS.map((squad) => ({
    ...squad,
    totalPoints: 0,
    boysPoints: 0,
    girlsPoints: 0,
    filteredPoints: 0,
    gold: 0,
    silver: 0,
    bronze: 0,
    breakdown: [],
  }));

  const squadMap = new Map(stats.map((s) => [s.id, s]));

  results.forEach((result) => {
    const event = eventMap.get(result.eventId);
    if (!event) return;

    // Normalize Admin Firestore fields (first/second/third) & fallback (gold/silver/bronze)
    const normalized = {
      gold: result.first || result.gold || '',
      silver: result.second || result.silver || '',
      bronze: result.third || result.bronze || '',
    };

    const awardedPlaces = event.hasThird
      ? ['gold', 'silver', 'bronze']
      : ['gold', 'silver'];

    awardedPlaces.forEach((place) => {
      const squadId = normalized[place];
      if (!squadId) return;
      const target = squadMap.get(squadId);
      if (!target) return;

      const pts = event.players * PLACEMENT_MULTIPLIERS[place];
      target.totalPoints += pts;
      if (event.division === 'Boys') target.boysPoints += pts;
      if (event.division === 'Girls') target.girlsPoints += pts;

      const matchesFilter =
        divisionFilter === 'ALL' || event.division === divisionFilter;

      if (matchesFilter) {
        target.filteredPoints += pts;
        target[place] += 1;
        target.breakdown.push({
          eventId: event.id,
          sport: event.name,
          division: event.division,
          players: event.players,
          place,
          points: pts,
        });
      }
    });
  });

  stats.sort((a, b) => {
    if (b.filteredPoints !== a.filteredPoints) return b.filteredPoints - a.filteredPoints;
    if (b.gold !== a.gold) return b.gold - a.gold;
    if (b.silver !== a.silver) return b.silver - a.silver;
    if (b.bronze !== a.bronze) return b.bronze - a.bronze;
    return a.id.localeCompare(b.id);
  });

  let currentRank = 1;
  return stats.map((row, idx) => {
    if (idx > 0) {
      const prev = stats[idx - 1];
      const isTied =
        row.filteredPoints === prev.filteredPoints &&
        row.gold === prev.gold &&
        row.silver === prev.silver &&
        row.bronze === prev.bronze;
      if (!isTied) currentRank = idx + 1;
    }
    return { ...row, rank: currentRank };
  });
}

export default function Leaderboard() {
  const pageRef = useRef(null);
  const videoRef = useRef(null);
  const [videoIdx, setVideoIdx] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  // Real-time Firestore state (frolic/leaderboard)
  const [liveResults, setLiveResults] = useState([]);

  const [divisionFilter, setDivisionFilter] = useState('ALL');
  const [expandedSquad, setExpandedSquad] = useState(null);
  const [guideCategory, setGuideCategory] = useState('All');
  const [previewSimulation, setPreviewSimulation] = useState(false);
  const [bannerHovered, setBannerHovered] = useState(false);

  const activeVideoSrc = HERO_VIDEO_SOURCES[videoIdx];

  // Subscribe to real-time leaderboard results from Firestore
  useEffect(() => {
    const unsubscribe = subscribeLeaderboard((data) => {
      const next = Array.isArray(data.results) ? data.results : [];
      setLiveResults(next);
      if (next.length > 0) {
        setPreviewSimulation(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const activeResults =
    liveResults.length > 0
      ? liveResults
      : previewSimulation
        ? SAMPLE_PREVIEW_RESULTS
        : [];

  const isLive = liveResults.length > 0;
  const hasScores = activeResults.length > 0;

  const standings = useMemo(
    () => computeStandings(activeResults, divisionFilter),
    [activeResults, divisionFilter],
  );

  const maxPoints = useMemo(
    () => Math.max(1, ...standings.map((s) => s.filteredPoints)),
    [standings],
  );

  const totalAwardedPoints = useMemo(
    () => standings.reduce((acc, s) => acc + s.filteredPoints, 0),
    [standings],
  );

  const filteredGuideRows = useMemo(() => {
    if (guideCategory === 'All') return SCORING_GUIDE_ROWS;
    return SCORING_GUIDE_ROWS.filter((row) => row.category === guideCategory);
  }, [guideCategory]);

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

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.lb-hero-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('.lb-section-reveal').forEach((section) => {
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

  const podiumOrder = hasScores
    ? [
        { squad: standings[1], tier: 'SILVER', rankLabel: '02', orderClass: 'order-2 lg:order-1 lg:mt-8', ring: 'border-[#d4d4d8]/35', badgeBg: 'bg-[#d4d4d8]/15 text-[#f4f4f5]', glow: 'rgba(212, 212, 216, 0.14)' },
        { squad: standings[0], tier: 'GOLD LEADER', rankLabel: '01', orderClass: 'order-1 lg:order-2', ring: 'border-[#f5b942]/60', badgeBg: 'bg-[#f5b942]/20 text-[#fde68a]', glow: 'rgba(245, 185, 66, 0.22)' },
        { squad: standings[2], tier: 'BRONZE', rankLabel: '03', orderClass: 'order-3 lg:order-3 lg:mt-12', ring: 'border-[#d97745]/40', badgeBg: 'bg-[#d97745]/15 text-[#fdba74]', glow: 'rgba(217, 119, 69, 0.14)' },
      ]
    : [];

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

        {/* Single balanced scrim — keeps the torch flame vivid and text crisp */}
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
          <div className="lb-hero-reveal flex flex-wrap items-center justify-between gap-4">
            <p
              className="font-helvetica font-medium uppercase text-[#e0341f]"
              style={{
                fontSize: 'clamp(11px, 0.82vw, 15px)',
                letterSpacing: '0.14em',
              }}
            >
              //OVERALL INTER-BRANCH CHAMPIONSHIP · RVSCET JAMSHEDPUR
            </p>

            {/* Live / Pre-Kickoff Status Pill */}
            <div className="inline-flex items-center gap-2.5 rounded-[2px] border border-[#fbeee0]/20 bg-[#0c0908]/82 px-3.5 py-2 backdrop-blur-md">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  isLive
                    ? 'animate-pulse bg-[#e0341f]'
                    : previewSimulation
                      ? 'animate-pulse bg-[#f5b942]'
                      : 'bg-[#fbeee0]/70'
                }`}
              />
              <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]">
                {isLive
                  ? `LIVE STANDINGS · ${liveResults.length} ${liveResults.length === 1 ? 'RESULT' : 'RESULTS'} IN`
                  : previewSimulation
                    ? 'DEMO SIMULATION · NOT OFFICIAL SCORES'
                    : 'PRE-KICKOFF · OPENS 21 DEC 2026'}
              </span>
            </div>
          </div>

          <h1
            className="lb-hero-reveal relative font-display font-black text-[#fbeee0]"
            style={{
              fontSize: 'clamp(56px, 11.2vw, 204px)',
              lineHeight: 1.02,
              letterSpacing: '-0.055em',
              marginTop: 'clamp(34px, 3.4vw, 58px)',
              textShadow: '0 14px 48px rgba(0, 0, 0, 0.6)',
            }}
          >
            Leaderboard
          </h1>

          <p
            className="lb-hero-reveal font-helvetica uppercase text-[#fbeee0]/65"
            style={{
              fontSize: 'clamp(10px, 0.78vw, 13.5px)',
              letterSpacing: '0.14em',
              marginTop: 'clamp(22px, 2.2vw, 36px)',
            }}
          >
            LOGICAL · TORQUE · CONCRETO · POWER · SILICON · COMPILER · 4 / 2 / 1 PER ATHLETE
          </p>

          <p
            className="lb-hero-reveal max-w-[920px] font-helvetica font-normal text-[#fbeee0]"
            style={{
              fontSize: 'clamp(20px, 2.25vw, 38px)',
              lineHeight: 1.28,
              letterSpacing: '-0.015em',
              marginTop: 'clamp(24px, 2.4vw, 40px)',
            }}
          >
            Every athlete on the field carries their branch on their back —
            <span className="text-[#f5b942]"> 4 points</span> per player for Gold,
            <span className="text-[#fbeee0]/85"> 2</span> for Silver, and
            <span className="text-[#d97745]"> 1</span> for Bronze across both Boys and Girls divisions.
          </p>

          {/* Frosted Glass Metric Strip — Generous Breathing Room */}
          <div
            className="lb-hero-reveal grid grid-cols-2 gap-4 sm:grid-cols-4"
            style={{ marginTop: 'clamp(32px, 3.2vw, 52px)' }}
          >
            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-5 py-5 backdrop-blur-md">
              <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                COMPETING SQUADS
              </p>
              <p className="mt-3.5 font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[36px]">
                06
              </p>
              <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                8 RVSCET Branches
              </p>
            </div>

            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-5 py-5 backdrop-blur-md">
              <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                PER-PLAYER SCALE
              </p>
              <p className="mt-3.5 font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[36px]">
                4 · 2 · 1
              </p>
              <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                Gold · Silver · Bronze
              </p>
            </div>

            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-5 py-5 backdrop-blur-md">
              <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                RESULTS LOGGED
              </p>
              <p className="mt-3.5 font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[36px]">
                {String(activeResults.length).padStart(2, '0')}
              </p>
              <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                Boys + Girls Finals
              </p>
            </div>

            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-5 py-5 backdrop-blur-md">
              <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                POINTS AWARDED
              </p>
              <p className="mt-3.5 font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[36px]">
                {totalAwardedPoints}
              </p>
              <p className="mt-2.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                {divisionFilter === 'ALL'
                  ? 'Combined Overall Tally'
                  : `${divisionFilter} Division Only`}
              </p>
            </div>
          </div>
        </header>

        {/* SPIRIT Double Hairline Divider */}
        <div
          aria-hidden="true"
          className="h-[14px] w-full border-y border-[#fbeee0]/15"
        />

        {/* 2. CHAMPIONSHIP PODIUM OR PRE-KICKOFF STANDBY */}
        <section
          aria-label="Championship Podium"
          className="lb-section-reveal py-[clamp(48px,5.2vw,88px)]"
        >
          {!isLive && (
            <div className="mb-8 flex flex-col justify-between gap-4 rounded-[4px] border border-[#e0341f]/40 bg-[#0c0908]/84 px-6 py-5 backdrop-blur-md sm:flex-row sm:items-center">
              <div>
                <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                  {previewSimulation
                    ? '//PREVIEW SIMULATION ACTIVE — SAMPLE DATA ONLY'
                    : '//STANDINGS LOCKED AT ZERO UNTIL FIRST FINAL'}
                </p>
                <p className="mt-2 font-helvetica text-[13px] text-[#fbeee0]/80 sm:text-[14px]">
                  {previewSimulation
                    ? 'Viewing sample FROLIC scores to inspect the Gold/Silver/Bronze podium, Boys + Girls bars, and point math. Toggle off to return to the official 0 PTS board.'
                    : 'All six squads enter FROLIC 2026 level at 0 points. Live standings ignite on 21 December as soon as the first medals are decided.'}
                </p>
              </div>

              <button
                type="button"
                data-variant={previewSimulation ? 'gold' : 'default'}
                onClick={() => {
                  setPreviewSimulation((prev) => !prev);
                  setExpandedSquad(null);
                }}
                className="frolic-glass-pill shrink-0 font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
              >
                {previewSimulation
                  ? 'Exit Preview (Show Official 0 PTS)'
                  : 'Preview Live Podium ✦'}
              </button>
            </div>
          )}

          {hasScores ? (
            <div>
              <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                    //TOP THREE CONTENDERS
                  </p>
                  <h2
                    className="mt-4 font-display font-black leading-[1.02] tracking-[-0.03em] text-[#fbeee0]"
                    style={{ fontSize: 'clamp(32px, 3.6vw, 60px)' }}
                  >
                    Championship Podium
                  </h2>
                </div>
                <p className="font-helvetica text-[11px] uppercase tracking-[0.14em] text-[#fbeee0]/65">
                  Showing:{' '}
                  <span className="font-semibold text-[#fbeee0]">
                    {divisionFilter === 'ALL'
                      ? 'Overall (Boys + Girls)'
                      : `${divisionFilter} Division`}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
                {podiumOrder.map(({ squad, tier, rankLabel, orderClass, ring, badgeBg, glow }) => {
                  if (!squad) return null;
                  const splitTotal = squad.boysPoints + squad.girlsPoints;
                  const boysPct = splitTotal > 0 ? Math.round((squad.boysPoints / splitTotal) * 100) : 50;
                  const girlsPct = 100 - boysPct;

                  return (
                    <article
                      key={squad.id}
                      className={`relative overflow-hidden rounded-[4px] border bg-[#0c0908]/86 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 ${ring} ${orderClass}`}
                      style={{
                        boxShadow:
                          '0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(251,238,224,0.08)',
                      }}
                    >
                      {/* Official Branch Jersey Color Top Strip */}
                      <div
                        aria-hidden="true"
                        className="h-1.5 w-full"
                        style={{ backgroundColor: squad.accent }}
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-3xl"
                        style={{ backgroundColor: glow }}
                      />

                      <div className="relative p-6 sm:p-7">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-[2px] px-2.5 py-1 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] ${badgeBg}`}
                          >
                            #{rankLabel} · {tier}
                          </span>
                          <span className="font-helvetica text-[11px] font-medium uppercase tracking-[0.12em] text-[#fbeee0]/55">
                            {squad.branches}
                          </span>
                        </div>

                        <div className="mt-7 flex items-baseline justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3
                                className="font-display font-black uppercase text-[#fbeee0]"
                                style={{
                                  fontSize: 'clamp(34px, 2.8vw, 44px)',
                                  lineHeight: 0.96,
                                  letterSpacing: '-0.035em',
                                }}
                              >
                                {squad.id}
                              </h3>
                              <span
                                className="rounded-[2px] border px-2 py-0.5 font-display text-[11px] font-black uppercase tracking-[0.14em]"
                                style={{
                                  borderColor: squad.badgeBorder,
                                  backgroundColor: squad.badgeBg,
                                  color: squad.badgeText,
                                }}
                              >
                                {squad.tagline}
                              </span>
                            </div>
                            <p className="mt-2 font-helvetica text-[12px] text-[#fbeee0]/65">
                              {squad.name}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="font-display text-[48px] font-black leading-none tracking-[-0.03em] text-[#fbeee0] sm:text-[56px]">
                              {squad.filteredPoints}
                            </p>
                            <p className="mt-2 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                              POINTS
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 grid grid-cols-3 gap-2 border-y border-[#fbeee0]/10 py-4 text-center">
                          <div>
                            <span className="block font-display text-[22px] font-black leading-none text-[#fde68a]">
                              {squad.gold}
                            </span>
                            <span className="mt-2 block font-helvetica text-[9px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/55">
                              GOLD
                            </span>
                          </div>
                          <div className="border-x border-[#fbeee0]/10">
                            <span className="block font-display text-[22px] font-black leading-none text-[#e4e4e7]">
                              {squad.silver}
                            </span>
                            <span className="mt-2 block font-helvetica text-[9px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/55">
                              SILVER
                            </span>
                          </div>
                          <div>
                            <span className="block font-display text-[22px] font-black leading-none text-[#fdba74]">
                              {squad.bronze}
                            </span>
                            <span className="mt-2 block font-helvetica text-[9px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/55">
                              BRONZE
                            </span>
                          </div>
                        </div>

                        <div className="mt-5">
                          <div className="flex items-center justify-between font-helvetica text-[10px] font-semibold uppercase tracking-[0.1em]">
                            <span className="text-[#fbeee0]/85">
                              Boys · {squad.boysPoints} pts
                            </span>
                            <span className="text-[#fde68a]">
                              Girls · {squad.girlsPoints} pts
                            </span>
                          </div>
                          <div className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full bg-[#fbeee0]/10">
                            <div
                              className="h-full bg-[#e0341f] transition-all duration-500"
                              style={{ width: `${boysPct}%` }}
                            />
                            <div
                              className="h-full bg-[#f5b942] transition-all duration-500"
                              style={{ width: `${girlsPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 px-6 py-14 text-center backdrop-blur-md sm:px-12">
              <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0341f]">
                //THE THRONE IS OPEN
              </p>
              <h2
                className="mt-5 font-display font-black uppercase leading-[1.04] tracking-[-0.03em] text-[#fbeee0]"
                style={{ fontSize: 'clamp(28px, 3.8vw, 58px)' }}
              >
                Six Squads. Zero Points. Everything To Win.
              </h2>
              <p className="mx-auto mt-5 max-w-[60ch] font-helvetica text-[14px] leading-[1.68] text-[#fbeee0]/75 sm:text-[15px]">
                The overall FROLIC ’26 Rolling Trophy belongs to the branch that
                dominates across both Boys and Girls events. The Championship
                Podium unlocks automatically the moment Day 1 results are logged.
              </p>
            </div>
          )}
        </section>

        {/* 3. FULL 6-SQUAD STANDINGS TABLE */}
        <section
          aria-label="Full Branch Standings"
          className="lb-section-reveal border-t border-[#fbeee0]/15 py-[clamp(48px,5.2vw,88px)]"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                //OFFICIAL POINTS TABLE
              </p>
              <h2
                className="mt-4 font-display font-black leading-[1.02] tracking-[-0.03em] text-[#fbeee0]"
                style={{ fontSize: 'clamp(34px, 4vw, 68px)' }}
              >
                Branch Standings
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter standings by division"
              className="inline-flex flex-wrap gap-2"
            >
              {DIVISION_FILTERS.map((div) => {
                const active = divisionFilter === div;
                return (
                  <button
                    key={div}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    data-active={active ? 'true' : 'false'}
                    onClick={() => setDivisionFilter(div)}
                    className="frolic-glass-pill font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                  >
                    {div === 'ALL' ? 'Overall Combined' : `${div} Division`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/84 backdrop-blur-md">
            <div className="hidden grid-cols-12 items-center border-b border-[#fbeee0]/15 bg-[#0c0806]/85 px-6 py-4 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/55 lg:grid">
              <div className="col-span-1">RANK</div>
              <div className="col-span-3">BRANCH SQUAD</div>
              <div className="col-span-3">BOYS + GIRLS SPLIT</div>
              <div className="col-span-2 text-center">MEDALS (G · S · B)</div>
              <div className="col-span-2 text-right">TOTAL PTS</div>
              <div className="col-span-1 text-right">LOG</div>
            </div>

            <div className="divide-y divide-[#fbeee0]/10">
              {standings.map((squad) => {
                const isExpanded = expandedSquad === squad.id;
                const progressPct = hasScores
                  ? Math.max(4, Math.round((squad.filteredPoints / maxPoints) * 100))
                  : 0;
                const splitTotal = squad.boysPoints + squad.girlsPoints;
                const boysShare =
                  splitTotal > 0
                    ? Math.round((squad.boysPoints / splitTotal) * 100)
                    : 50;

                return (
                  <Fragment key={squad.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSquad(isExpanded ? null : squad.id)
                      }
                      aria-expanded={isExpanded}
                      className="frolic-glass-row grid w-full grid-cols-1 items-center gap-4 focus:outline-none focus-visible:bg-[#1d110d] lg:grid-cols-12"
                    >
                      <div className="flex items-center justify-between lg:col-span-1 lg:block">
                        <span
                          className={`font-display text-[26px] font-black leading-none ${
                            hasScores && squad.rank === 1
                              ? 'text-[#f5b942]'
                              : hasScores && squad.rank === 2
                                ? 'text-[#e4e4e7]'
                                : hasScores && squad.rank === 3
                                  ? 'text-[#fdba74]'
                                  : 'text-[#fbeee0]/55'
                          }`}
                        >
                          {String(squad.rank).padStart(2, '0')}
                        </span>

                        <span className="font-display text-[28px] font-black text-[#fbeee0] lg:hidden">
                          {squad.filteredPoints}{' '}
                          <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] text-[#e0341f]">
                            PTS
                          </span>
                        </span>
                      </div>

                      <div className="lg:col-span-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: squad.accent }}
                          />
                          <span className="font-display text-[22px] font-black leading-tight text-[#fbeee0]">
                            {squad.id}
                          </span>
                          <span
                            className="rounded-[2px] border px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-[0.14em]"
                            style={{
                              borderColor: squad.badgeBorder,
                              backgroundColor: squad.badgeBg,
                              color: squad.badgeText,
                            }}
                          >
                            {squad.tagline}
                          </span>
                        </div>
                        <p className="mt-1.5 font-helvetica text-[12px] text-[#fbeee0]/65">
                          {squad.name}
                        </p>
                      </div>

                      <div className="lg:col-span-3 lg:pr-4">
                        <div className="flex items-center justify-between font-helvetica text-[10px] font-semibold uppercase tracking-[0.1em] text-[#fbeee0]/65">
                          <span>Boys: {squad.boysPoints}</span>
                          <span>Girls: {squad.girlsPoints}</span>
                        </div>

                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#fbeee0]/10">
                          {hasScores && (
                            <div
                              className="flex h-full overflow-hidden rounded-full transition-all duration-500"
                              style={{ width: `${progressPct}%` }}
                            >
                              <div
                                className="h-full bg-[#e0341f]"
                                style={{
                                  width:
                                    divisionFilter === 'Girls'
                                      ? '0%'
                                      : divisionFilter === 'Boys'
                                        ? '100%'
                                        : `${boysShare}%`,
                                }}
                              />
                              <div
                                className="h-full bg-[#f5b942]"
                                style={{
                                  width:
                                    divisionFilter === 'Boys'
                                      ? '0%'
                                      : divisionFilter === 'Girls'
                                        ? '100%'
                                        : `${100 - boysShare}%`,
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 lg:col-span-2 lg:justify-center">
                        <span className="rounded-[2px] border border-[#f5b942]/30 bg-[#f5b942]/10 px-2 py-0.5 font-helvetica text-[11px] font-bold text-[#fde68a]">
                          {squad.gold}G
                        </span>
                        <span className="rounded-[2px] border border-[#e4e4e7]/25 bg-[#e4e4e7]/10 px-2 py-0.5 font-helvetica text-[11px] font-bold text-[#f4f4f5]">
                          {squad.silver}S
                        </span>
                        <span className="rounded-[2px] border border-[#d97745]/30 bg-[#d97745]/10 px-2 py-0.5 font-helvetica text-[11px] font-bold text-[#fdba74]">
                          {squad.bronze}B
                        </span>
                      </div>

                      <div className="hidden text-right lg:col-span-2 lg:block">
                        <span className="font-display text-[32px] font-black leading-none text-[#fbeee0]">
                          {squad.filteredPoints}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#fbeee0]/10 pt-3 font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/65 lg:col-span-1 lg:justify-end lg:border-t-0 lg:pt-0">
                        <span className="lg:hidden">
                          {isExpanded ? 'Hide Sport Breakdown' : 'View Sport Breakdown'}
                        </span>
                        <span
                          className={`inline-block transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-[#e0341f]' : ''
                          }`}
                        >
                          ▾
                        </span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[#fbeee0]/10 bg-[#0a0605]/90 px-5 py-5 sm:px-8">
                        <p
                          className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em]"
                          style={{ color: squad.badgeText }}
                        >
                          //{squad.id} · {squad.tagline} SCORING BREAKDOWN ({divisionFilter === 'ALL' ? 'BOYS + GIRLS' : divisionFilter.toUpperCase()})
                        </p>

                        {squad.breakdown.length === 0 ? (
                          <p className="mt-3 font-helvetica text-[13px] text-[#fbeee0]/65">
                            No completed medal finishes recorded for {squad.id} in this division yet.
                          </p>
                        ) : (
                          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {squad.breakdown.map((entry) => (
                              <div
                                key={`${squad.id}-${entry.eventId}-${entry.place}`}
                                className="flex items-center justify-between gap-3 rounded-[3px] border border-[#fbeee0]/10 bg-[#140d0a] px-4 py-3"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-helvetica text-[13px] font-semibold text-[#fbeee0]">
                                    {entry.sport}
                                  </p>
                                  <p className="mt-1 font-helvetica text-[10px] uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                    {entry.division} · {entry.players}{' '}
                                    {entry.players === 1 ? 'Player' : 'Players'} ·{' '}
                                    <span
                                      className={
                                        entry.place === 'gold'
                                          ? 'text-[#fde68a]'
                                          : entry.place === 'silver'
                                            ? 'text-[#e4e4e7]'
                                            : 'text-[#fdba74]'
                                      }
                                    >
                                      {entry.place}
                                    </span>
                                  </p>
                                </div>
                                <span className="shrink-0 font-display text-[22px] font-black text-[#fbeee0]">
                                  +{entry.points}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-helvetica text-[11px] text-[#fbeee0]/60">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-4 rounded-full bg-[#e0341f]" />
                Boys Squad Points
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-4 rounded-full bg-[#f5b942]" />
                Girls Squad Points
              </span>
            </div>
            <span>
              Tiebreaker order: Total Points → Golds → Silvers → Bronzes
            </span>
          </div>
        </section>

        {/* 4. OFFICIAL FROLIC POINT SYSTEM MATRIX */}
        <section
          aria-label="Official FROLIC Point System"
          className="lb-section-reveal border-t border-[#fbeee0]/15 py-[clamp(48px,5.2vw,88px)]"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                //TRANSPARENT SCORING FORMULA
              </p>
              <h2
                className="mt-4 font-display font-black leading-[1.02] tracking-[-0.03em] text-[#fbeee0]"
                style={{ fontSize: 'clamp(34px, 4vw, 68px)' }}
              >
                Point System
              </h2>
              <p className="mt-4 max-w-[66ch] font-helvetica text-[14px] leading-[1.68] text-[#fbeee0]/75 sm:text-[15px]">
                Every playing spot carries equal value across all disciplines:
                <strong className="font-semibold text-[#fbeee0]"> 4 points per player</strong> for Winner / 1st place and
                <strong className="font-semibold text-[#fbeee0]"> 2 points per player</strong> for Runner-Up / 2nd in knockout team and indoor games, while Track &amp; Field, Shot Put, and Face Painting award 1st (×4), 2nd (×2), and
                <strong className="font-semibold text-[#fbeee0]"> 1 point per player</strong> for 3rd place. Boys, Girls, and Open finishes add directly to their branch total.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {GUIDE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  data-active={guideCategory === cat ? 'true' : 'false'}
                  onClick={() => setGuideCategory(cat)}
                  className="frolic-glass-pill font-helvetica text-[11px] font-medium uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 overflow-x-auto rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/84 backdrop-blur-md">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#fbeee0]/15 bg-[#0c0806]/85 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/55">
                  <th className="px-6 py-4">SPORT / EVENT</th>
                  <th className="px-4 py-4">DIVISION</th>
                  <th className="px-4 py-4 text-center">PLAYERS / TEAM</th>
                  <th className="px-4 py-4 text-right text-[#fde68a]">1ST (×4)</th>
                  <th className="px-4 py-4 text-right text-[#e4e4e7]">2ND (×2)</th>
                  <th className="px-6 py-4 text-right text-[#fdba74]">3RD (×1)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#fbeee0]/10 font-helvetica text-[14px]">
                {filteredGuideRows.map((row) => (
                  <tr
                    key={row.sport}
                    className="transition-colors hover:bg-[#1a100d]/70"
                  >
                    <td className="px-6 py-4 font-semibold text-[#fbeee0]">
                      {row.sport}
                    </td>
                    <td className="px-4 py-4 text-[12px] uppercase tracking-[0.1em] text-[#fbeee0]/75">
                      {row.division}
                    </td>
                    <td className="px-4 py-4 text-center font-semibold text-[#fbeee0]/85">
                      {row.players}
                    </td>
                    <td className="px-4 py-4 text-right font-display text-[20px] font-black text-[#fde68a]">
                      {row.players * 4}
                    </td>
                    <td className="px-4 py-4 text-right font-display text-[20px] font-black text-[#e4e4e7]">
                      {row.players * 2}
                    </td>
                    <td
                      className={`px-6 py-4 text-right font-display text-[20px] font-black ${
                        row.hasThird ? 'text-[#fdba74]' : 'text-[#fbeee0]/30'
                      }`}
                    >
                      {row.hasThird ? row.players * 1 : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 font-helvetica text-[12px] leading-relaxed text-[#fbeee0]/60">
            Knockout team &amp; indoor games award Winner (×4) and Runner-Up (×2) points only. Track &amp; Field, Shot Put, and Face Painting award 1st (×4), 2nd (×2), and 3rd (×1).
          </p>
        </section>
      </div>

      {/* 5. CLIMAX BANNER — Fitted Cleanly Inside Page Margins */}
      <section
        aria-label="Explore FROLIC 2026 Teams"
        className="lb-section-reveal relative z-10 border-t border-[#fbeee0]/15 bg-[#0c0908]/45 pt-[clamp(48px,5.8vw,96px)] pb-[clamp(44px,5vw,84px)] backdrop-blur-sm"
      >
        <div
          className="mx-auto w-full max-w-[1960px]"
          style={{ paddingInline: 'clamp(20px, 4.6vw, 94px)' }}
        >
          <div className="flex justify-center">
            <Link
              to="/teams"
              aria-label="Meet the 8 branches and 6 squads of FROLIC 2026"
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
                CLAIM@THECROWN
              </span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-helvetica text-[11px] font-medium uppercase tracking-[0.14em] text-[#fbeee0]/65 sm:text-[12px]">
            <Link
              to="/teams"
              className="transition-colors hover:text-[#fbeee0]"
            >
              Meet All 6 Squads →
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
            <span aria-hidden="true" className="text-[#e0341f]/60">
              ✦
            </span>
            <Link
              to="/events"
              className="transition-colors hover:text-[#fbeee0]"
            >
              Arena Lineup →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}