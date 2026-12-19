import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DEFAULT_ANNOUNCEMENTS, subscribeLive } from '../lib/frolicDb';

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
 * 2. OFFICIAL 6 SQUADS — COLORS, FULL NAMES & JERSEY TAGLINES
 * ============================================================================
 */
const SQUAD_META = {
  CSE: {
    name: 'Computer Science & Engg.',
    tagline: 'LOGICAL',
    accent: '#1d4ed8',
    badgeBg: 'rgba(29, 78, 216, 0.24)',
    badgeBorder: 'rgba(59, 130, 246, 0.65)',
    badgeText: '#60a5fa',
  },
  ME: {
    name: 'Mechanical Engineering',
    tagline: 'TORQUE',
    accent: '#dc2626',
    badgeBg: 'rgba(220, 38, 38, 0.2)',
    badgeBorder: 'rgba(239, 68, 68, 0.65)',
    badgeText: '#f87171',
  },
  CE: {
    name: 'Civil Engineering',
    tagline: 'CONCRETO',
    accent: '#9ca3af',
    badgeBg: 'rgba(156, 163, 175, 0.18)',
    badgeBorder: 'rgba(209, 213, 219, 0.55)',
    badgeText: '#d1d5db',
  },
  EEE: {
    name: 'Electrical & Electronics',
    tagline: 'POWER',
    accent: '#16a34a',
    badgeBg: 'rgba(22, 163, 74, 0.2)',
    badgeBorder: 'rgba(34, 197, 94, 0.65)',
    badgeText: '#4ade80',
  },
  ECE: {
    name: 'Electronics & Comm.',
    tagline: 'SILICON',
    accent: '#eab308',
    badgeBg: 'rgba(234, 179, 8, 0.18)',
    badgeBorder: 'rgba(250, 204, 21, 0.65)',
    badgeText: '#fde047',
  },
  MCA: {
    name: 'MCA · BBA · BCA Combined Squad',
    tagline: 'COMPILER',
    accent: '#38bdf8',
    badgeBg: 'rgba(56, 189, 248, 0.18)',
    badgeBorder: 'rgba(56, 189, 248, 0.65)',
    badgeText: '#7dd3fc',
  },
};

function getSquadMeta(code) {
  return (
    SQUAD_META[code] || {
      name: code || 'Squad',
      tagline: '',
      accent: '#e0341f',
      badgeBg: 'rgba(251, 238, 224, 0.1)',
      badgeBorder: 'rgba(251, 238, 224, 0.25)',
      badgeText: '#fbeee0',
    }
  );
}

const SPORT_FILTERS = ['ALL', 'Cricket', 'Football', 'Basketball', 'Volleyball'];

const STATUS_FILTERS = [
  { id: 'ALL', label: 'All Matches' },
  { id: 'LIVE', label: 'Live Now' },
  { id: 'COMPLETED', label: 'Completed (FT)' },
];

/**
 * Extracts a numeric timestamp for reverse chronological sorting (newest first).
 * Supports explicit timestamps or the trailing Date.now() suffix in match IDs.
 */
function getMatchSortTimestamp(match) {
  if (typeof match?.completedAt === 'number') return match.completedAt;
  if (typeof match?.createdAt === 'number') return match.createdAt;
  if (typeof match?.updatedAt === 'number') return match.updatedAt;
  if (typeof match?.id === 'string') {
    const tsMatch = match.id.match(/(\d{10,})$/);
    if (tsMatch) return Number(tsMatch[1]);
  }
  return 0;
}

function sortReverseChronological(list) {
  return list
    .map((match, idx) => ({
      match,
      idx,
      ts: getMatchSortTimestamp(match),
    }))
    .sort((a, b) => {
      if (b.ts !== a.ts) return b.ts - a.ts;
      return a.idx - b.idx;
    })
    .map((entry) => entry.match);
}

function ballBadgeStyle(ball) {
  const b = String(ball || '').toUpperCase();
  if (b === 'W' || b.endsWith('+W')) {
    return 'border-[#e0341f] bg-[#e0341f] text-[#fbeee0]';
  }
  if (b === '6') {
    return 'border-[#f5b942] bg-[#f5b942] text-[#0c0908]';
  }
  if (b === '4') {
    return 'border-[#fbeee0]/65 bg-[#fbeee0]/18 text-[#fbeee0]';
  }
  if (b.startsWith('NB')) {
    return 'border-[#f5b942]/75 bg-[#f5b942]/18 text-[#fde68a]';
  }
  if (b.startsWith('WD')) {
    return 'border-[#38bdf8]/70 bg-[#38bdf8]/16 text-[#7dd3fc]';
  }
  if (/^\d+(B|LB)$/.test(b)) {
    return 'border-[#a78bfa]/70 bg-[#a78bfa]/16 text-[#c4b5fd]';
  }
  return 'border-[#fbeee0]/20 bg-[#0c0806]/80 text-[#fbeee0]/75';
}

function formatStatusNote(match, stripFreeHit = false) {
  if (!match) return '';
  const raw = String(match.statusNote || '');

  if (match.status === 'FT') {
    if (match.sport === 'Basketball' && (/live/i.test(raw) || /^q[1-4]/i.test(raw) || !raw)) {
      const scoreA = Number(match.teamA?.score) || 0;
      const scoreB = Number(match.teamB?.score) || 0;
      if (scoreA > scoreB) return `Full Time · ${match.teamA.code} won ${scoreA}–${scoreB}`;
      if (scoreB > scoreA) return `Full Time · ${match.teamB.code} won ${scoreB}–${scoreA}`;
      return `Full Time · Match Tied ${scoreA}–${scoreB}`;
    }
    if (match.sport === 'Football' && (/half/i.test(raw) || /live/i.test(raw) || !raw)) {
      const scoreA = Number(match.teamA?.score) || 0;
      const scoreB = Number(match.teamB?.score) || 0;
      if (scoreA > scoreB) return `Full Time · ${match.teamA.code} won ${scoreA}–${scoreB}`;
      if (scoreB > scoreA) return `Full Time · ${match.teamB.code} won ${scoreB}–${scoreA}`;
      return `Full Time · Match Drawn ${scoreA}–${scoreB}`;
    }
    return raw.replace(/\s*·\s*FREE HIT$/i, '');
  }

  return stripFreeHit ? raw.replace(/\s*·\s*FREE HIT$/i, '') : raw;
}

function formatFeedTimestamp(item) {
  const rawTime = String(item?.time || '').trim();
  if (rawTime.includes('·')) return rawTime;

  let ts = typeof item?.createdAt === 'number' ? item.createdAt : 0;
  if (!ts && typeof item?.id === 'string') {
    const match = item.id.match(/(\d{10,})$/);
    if (match) ts = Number(match[1]);
  }
  if (!ts) return rawTime;

  const dateStr = new Date(ts).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
  return rawTime ? `${dateStr} · ${rawTime}` : dateStr;
}

function DivisionBadge({ division, compact = false }) {
  if (!division) return null;
  const toneClass =
    division === 'Girls'
      ? 'border border-[#f5b942]/45 bg-[#f5b942]/15 text-[#fde68a]'
      : 'border border-[#fbeee0]/25 bg-[#fbeee0]/10 text-[#fbeee0]/85';
  const sizeClass = compact
    ? 'px-1.5 py-0.5 tracking-[0.1em]'
    : 'px-2 py-0.5 tracking-[0.12em]';

  return (
    <span
      className={`rounded-[2px] font-helvetica text-[9px] font-semibold uppercase ${sizeClass} ${toneClass}`}
    >
      {division}
    </span>
  );
}

function SquadTaglineBadge({ code }) {
  const meta = getSquadMeta(code);
  if (!meta.tagline) return null;

  return (
    <span
      className="rounded-[2px] border px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-[0.14em]"
      style={{
        borderColor: meta.badgeBorder,
        backgroundColor: meta.badgeBg,
        color: meta.badgeText,
      }}
    >
      {meta.tagline}
    </span>
  );
}

export default function Live() {
  const pageRef = useRef(null);
  const videoRef = useRef(null);
  const [videoIdx, setVideoIdx] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  // Real-time Firestore state (frolic/live)
  const [liveMatches, setLiveMatches] = useState([]);
  const [liveAnnouncements, setLiveAnnouncements] = useState(DEFAULT_ANNOUNCEMENTS);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sportFilter, setSportFilter] = useState('ALL');
  const [selectedMatchId, setSelectedMatchId] = useState(null);
  const [cricketTab, setCricketTab] = useState('live');
  const [inningsIdx, setInningsIdx] = useState(0);
  const [bannerHovered, setBannerHovered] = useState(false);

  const activeVideoSrc = HERO_VIDEO_SOURCES[videoIdx];

  // Subscribe to real-time updates from Firestore
  useEffect(() => {
    const unsubscribe = subscribeLive((data) => {
      setLiveMatches(Array.isArray(data.matches) ? data.matches : []);
      setLiveAnnouncements(
        Array.isArray(data.announcements)
          ? data.announcements
          : DEFAULT_ANNOUNCEMENTS,
      );
    });
    return () => unsubscribe();
  }, []);

  // Reverse chronological order: newest LIVE matches first, then newest COMPLETED (FT) matches
  const allMatches = useMemo(() => {
    const ongoing = sortReverseChronological(
      liveMatches.filter((m) => m.status === 'LIVE'),
    );
    const finished = sortReverseChronological(
      liveMatches.filter((m) => m.status !== 'LIVE'),
    );
    return [...ongoing, ...finished];
  }, [liveMatches]);

  const allAnnouncements = liveAnnouncements;
  const hasMatches = allMatches.length > 0;

  // Sport-scoped matches (used for status badge counts + status filtering)
  const sportScopedMatches = useMemo(() => {
    if (sportFilter === 'ALL') return allMatches;
    return allMatches.filter((m) => m.sport === sportFilter);
  }, [allMatches, sportFilter]);

  const scopedLiveCount = useMemo(
    () => sportScopedMatches.filter((m) => m.status === 'LIVE').length,
    [sportScopedMatches],
  );

  const scopedCompletedCount = useMemo(
    () => sportScopedMatches.filter((m) => m.status !== 'LIVE').length,
    [sportScopedMatches],
  );

  // Final filtered list preserving reverse chronological order for every sport & status
  const filteredMatches = useMemo(() => {
    if (statusFilter === 'LIVE') {
      return sportScopedMatches.filter((m) => m.status === 'LIVE');
    }
    if (statusFilter === 'COMPLETED') {
      return sportScopedMatches.filter((m) => m.status !== 'LIVE');
    }
    return sportScopedMatches;
  }, [sportScopedMatches, statusFilter]);

  const activeMatch = useMemo(() => {
    if (filteredMatches.length === 0) return null;
    const found = filteredMatches.find((m) => m.id === selectedMatchId);
    return found || filteredMatches[0];
  }, [filteredMatches, selectedMatchId]);

  const safeInningsIdx =
    activeMatch?.innings && activeMatch.innings[inningsIdx] ? inningsIdx : 0;
  const currentInnings = activeMatch?.innings?.[safeInningsIdx] || null;

  const isFreeHitLive =
    activeMatch?.sport === 'Cricket' &&
    activeMatch.status === 'LIVE' &&
    Boolean(activeMatch.liveStrip?.freeHit);

  const liveMatchCount = allMatches.filter((m) => m.status === 'LIVE').length;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Ensure muted autoplay kicks in reliably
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
      gsap.from('.live-hero-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('.live-section-reveal').forEach((section) => {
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

  const handleSelectMatch = (matchId) => {
    setSelectedMatchId(matchId);
    setCricketTab('live');
    setInningsIdx(0);
  };

  const handleStatusFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    setSelectedMatchId(null);
    setCricketTab('live');
    setInningsIdx(0);
  };

  const handleSportFilterChange = (nextSport) => {
    setSportFilter(nextSport);
    setSelectedMatchId(null);
    setCricketTab('live');
    setInningsIdx(0);
  };

  const activeTeamAMeta = activeMatch ? getSquadMeta(activeMatch.teamA.code) : null;
  const activeTeamBMeta = activeMatch ? getSquadMeta(activeMatch.teamB.code) : null;

  const activeFootballClockLabel =
    activeMatch?.status === 'FT'
      ? 'Full Time'
      : activeMatch?.football?.clock || 'Live';

  const activeBasketballClockLabel =
    activeMatch?.status === 'FT'
      ? 'Full Time'
      : activeMatch?.basketball?.quarterClock || 'Live';

  const emptyStateLabel =
    statusFilter === 'LIVE'
      ? `No Live ${sportFilter === 'ALL' ? '' : `${sportFilter} `}Matches Right Now`
      : statusFilter === 'COMPLETED'
        ? `No Completed ${sportFilter === 'ALL' ? '' : `${sportFilter} `}Matches Yet`
        : `No ${sportFilter} Fixtures Recorded Yet`;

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
          FOREGROUND FROSTED BROADCAST CONTENT
         ==================================================================== */}
      <div
        className="relative z-10 mx-auto w-full max-w-[1960px]"
        style={{
          paddingInline: 'clamp(20px, 4.6vw, 94px)',
          paddingTop: 'clamp(92px, 8vw, 144px)',
        }}
      >
        {/* 1. HERO HEADER */}
        <header style={{ paddingBottom: 'clamp(40px, 4.4vw, 72px)' }}>
          <div className="live-hero-reveal flex flex-wrap items-center justify-between gap-4">
            <p
              className="font-helvetica font-medium uppercase text-[#e0341f]"
              style={{
                fontSize: 'clamp(11px, 0.82vw, 15px)',
                letterSpacing: '0.14em',
              }}
            >
              //ARENA BROADCAST DESK · RVSCET JAMSHEDPUR
            </p>

            <div className="inline-flex items-center gap-2.5 rounded-[2px] border border-[#fbeee0]/20 bg-[#0c0908]/82 px-3.5 py-2 backdrop-blur-md">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  liveMatchCount > 0
                    ? 'animate-pulse bg-[#e0341f]'
                    : 'bg-[#fbeee0]/70'
                }`}
              />
              <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]">
                {liveMatchCount > 0
                  ? `ON AIR · ${liveMatchCount} LIVE ${liveMatchCount === 1 ? 'MATCH' : 'MATCHES'}`
                  : hasMatches
                    ? `MATCHDAY FEED · ${allMatches.length} SCORECARDS`
                    : 'BROADCAST STANDBY · GOES LIVE 21 DEC'}
              </span>
            </div>
          </div>

          <h1
            className="live-hero-reveal relative font-display font-black text-[#fbeee0]"
            style={{
              fontSize: 'clamp(56px, 11.4vw, 206px)',
              lineHeight: 1.02,
              letterSpacing: '-0.055em',
              marginTop: 'clamp(34px, 3.4vw, 58px)',
              textShadow: '0 14px 48px rgba(0, 0, 0, 0.6)',
            }}
          >
            Live Center
          </h1>

          <p
            className="live-hero-reveal font-helvetica uppercase text-[#fbeee0]/65"
            style={{
              fontSize: 'clamp(10px, 0.78vw, 13.5px)',
              letterSpacing: '0.14em',
              marginTop: 'clamp(22px, 2.2vw, 36px)',
            }}
          >
            BALL-BY-BALL CRICKET · FOOTBALL TIMELINES · BASKETBALL QUARTERS · VOLLEYBALL SETS · CAMPUS FEED
          </p>

          <p
            className="live-hero-reveal max-w-[920px] font-helvetica font-normal text-[#fbeee0]"
            style={{
              fontSize: 'clamp(20px, 2.25vw, 38px)',
              lineHeight: 1.28,
              letterSpacing: '-0.015em',
              marginTop: 'clamp(24px, 2.4vw, 40px)',
            }}
          >
            Real-time match scorecards, over-by-over Cricket trackers, and instant Sports Committee announcements — straight from the touchlines of RVSCET.
          </p>
        </header>

        {/* SPIRIT Double Hairline Divider */}
        <div
          aria-hidden="true"
          className="h-[14px] w-full border-y border-[#fbeee0]/15"
        />

        {/* 2. HORIZONTAL MATCH TICKER STRIP (Appears automatically when matches exist) */}
        {hasMatches && (
          <section
            aria-label="Active and Completed Matches"
            className="pt-[clamp(36px,4vw,64px)]"
          >
            <div className="mb-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                  //MATCH TICKER · LATEST FIRST · SELECT A FIXTURE TO OPEN SCORECARD
                </p>

                {/* Status Filter Pills: ALL / LIVE NOW / COMPLETED (FT) */}
                <div
                  role="tablist"
                  aria-label="Filter matches by live or completed status"
                  className="flex flex-wrap gap-2"
                >
                  {STATUS_FILTERS.map((st) => {
                    const count =
                      st.id === 'ALL'
                        ? sportScopedMatches.length
                        : st.id === 'LIVE'
                          ? scopedLiveCount
                          : scopedCompletedCount;
                    const isActive = statusFilter === st.id;

                    return (
                      <button
                        key={st.id}
                        role="tab"
                        aria-selected={isActive}
                        type="button"
                        data-active={isActive ? 'true' : 'false'}
                        data-variant={
                          st.id === 'COMPLETED' && isActive ? 'gold-soft' : 'default'
                        }
                        onClick={() => handleStatusFilterChange(st.id)}
                        className="frolic-glass-pill inline-flex items-center gap-2 font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                      >
                        {st.id === 'LIVE' && (
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${
                              scopedLiveCount > 0
                                ? 'animate-pulse bg-[#fbeee0]'
                                : 'bg-[#fbeee0]/40'
                            }`}
                          />
                        )}
                        <span>{st.label}</span>
                        <span className="rounded-[2px] bg-[#0c0908]/55 px-1.5 py-0.5 text-[9px] text-[#fbeee0]/85">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sport Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/50">
                  SPORT:
                </span>
                {SPORT_FILTERS.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    data-active={sportFilter === sp ? 'true' : 'false'}
                    onClick={() => handleSportFilterChange(sp)}
                    className="frolic-glass-pill font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>

            {filteredMatches.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {filteredMatches.map((m) => {
                  const isSelected = activeMatch?.id === m.id;
                  const metaA = getSquadMeta(m.teamA.code);
                  const metaB = getSquadMeta(m.teamB.code);
                  const cardFreeHit =
                    m.sport === 'Cricket' &&
                    m.status === 'LIVE' &&
                    Boolean(m.liveStrip?.freeHit);

                  return (
                    <button
                      key={m.id}
                      type="button"
                      data-active={isSelected ? 'true' : 'false'}
                      onClick={() => handleSelectMatch(m.id)}
                      className="frolic-glass-card flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                            {m.sport}
                          </span>
                          <DivisionBadge division={m.division} compact />
                        </div>
                        <div className="flex items-center gap-1.5">
                          {cardFreeHit && (
                            <span className="rounded-[2px] bg-[#f5b942] px-1.5 py-0.5 font-helvetica text-[9px] font-black uppercase tracking-[0.1em] text-[#0c0908]">
                              ⚡ FREE HIT
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 font-helvetica text-[9px] font-semibold uppercase tracking-[0.12em] ${
                              m.status === 'LIVE'
                                ? 'bg-[#e0341f] text-[#fbeee0]'
                                : 'bg-[#fbeee0]/15 text-[#fbeee0]/85'
                            }`}
                          >
                            {m.status === 'LIVE' && (
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#fbeee0]" />
                            )}
                            {m.status}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="inline-flex items-center gap-2 font-display text-[20px] font-black text-[#fbeee0]">
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: metaA.accent }}
                            />
                            {m.teamA.code}
                          </span>
                          <span className="font-display text-[20px] font-black text-[#fbeee0]">
                            {m.teamA.score}
                            {m.teamA.meta && (
                              <span className="ml-1.5 font-helvetica text-[11px] font-normal text-[#fbeee0]/55">
                                {m.teamA.meta}
                              </span>
                            )}
                          </span>
                        </div>

                        <div className="flex items-baseline justify-between gap-2">
                          <span className="inline-flex items-center gap-2 font-display text-[20px] font-black text-[#fbeee0]">
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: metaB.accent }}
                            />
                            {m.teamB.code}
                          </span>
                          <span className="font-display text-[20px] font-black text-[#fbeee0]">
                            {m.teamB.score}
                            {m.teamB.meta && (
                              <span className="ml-1.5 font-helvetica text-[11px] font-normal text-[#fbeee0]/55">
                                {m.teamB.meta}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      <p className="mt-3.5 truncate border-t border-[#fbeee0]/10 pt-2.5 font-helvetica text-[11px] font-medium text-[#fde68a]">
                        {formatStatusNote(m, cardFreeHit)}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* 3. MAIN BROADCAST WORKSPACE (8-COL MATCH CENTER + 4-COL CAMPUS FEED) */}
        <section
          aria-label="Live Match Center and Broadcast Feed"
          className="live-section-reveal py-[clamp(40px,4.5vw,76px)]"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* ==============================================================
                LEFT 8 COLS: ACTIVE MATCH SCORECARD CENTER
               ============================================================== */}
            <div className="lg:col-span-8">
              {!activeMatch ? (
                <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 p-8 text-center backdrop-blur-md sm:p-14">
                  <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0341f]">
                    {hasMatches
                      ? `//${statusFilter === 'COMPLETED' ? 'COMPLETED HISTORY' : statusFilter === 'LIVE' ? 'LIVE FEED' : 'MATCH FILTER'} · ${sportFilter.toUpperCase()}`
                      : '//BROADCAST DESK READY · GOES LIVE 21 DEC'}
                  </p>
                  <h2
                    className="mt-5 font-display font-black uppercase leading-[1.04] tracking-[-0.03em] text-[#fbeee0]"
                    style={{ fontSize: 'clamp(28px, 3.4vw, 52px)' }}
                  >
                    {hasMatches ? emptyStateLabel : 'Waiting For The First Whistle'}
                  </h2>
                  <p className="mx-auto mt-4 max-w-[56ch] font-helvetica text-[14px] leading-[1.68] text-[#fbeee0]/75 sm:text-[15px]">
                    {hasMatches
                      ? statusFilter === 'LIVE' && scopedCompletedCount > 0
                        ? `All ${sportFilter === 'ALL' ? '' : `${sportFilter} `}matches so far have finished. Open Completed (FT) to browse full scorecards and match history.`
                        : `No matches match the current filter combination (${statusFilter} · ${sportFilter}). Switch back to All Matches to view available scorecards.`
                      : 'Live Cricket ball-by-ball scorecards, Football goal timelines, Basketball quarter tables, and Volleyball rally boards stream here throughout 21–23 December.'}
                  </p>

                  {hasMatches ? (
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      {statusFilter === 'LIVE' && scopedCompletedCount > 0 && (
                        <button
                          type="button"
                          data-variant="gold-soft"
                          onClick={() => handleStatusFilterChange('COMPLETED')}
                          className="frolic-glass-pill font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em]"
                        >
                          View Completed ({scopedCompletedCount}) →
                        </button>
                      )}
                      <button
                        type="button"
                        data-active="true"
                        onClick={() => {
                          setStatusFilter('ALL');
                          setSportFilter('ALL');
                          setSelectedMatchId(null);
                        }}
                        className="frolic-glass-pill font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em]"
                      >
                        Show All Matches ({allMatches.length})
                      </button>
                    </div>
                  ) : (
                    <div className="mt-8 grid grid-cols-2 gap-3 text-left sm:grid-cols-4">
                      {[
                        { sport: 'Cricket', desc: 'Runs · Overs · Extras · Auto Ball Log' },
                        { sport: 'Football', desc: 'Live Score · Goal Scorers & Time' },
                        { sport: 'Basketball', desc: 'Q1–Q4 Scores · Point Leaders' },
                        { sport: 'Volleyball', desc: 'Best of 3 Sets · 25 Pts Each' },
                      ].map((item) => (
                        <div
                          key={item.sport}
                          className="rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80 p-4"
                        >
                          <p className="font-display text-[17px] font-black text-[#fbeee0]">
                            {item.sport}
                          </p>
                          <p className="mt-1.5 font-helvetica text-[11px] leading-snug text-[#fbeee0]/60">
                            {item.desc}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="overflow-hidden rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/84 backdrop-blur-md">
                  {/* Match Header Bar */}
                  <div className="border-b border-[#fbeee0]/15 bg-[#0c0806]/85 px-5 py-5 sm:px-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                          //{activeMatch.sport} · {activeMatch.round}
                        </p>
                        <DivisionBadge division={activeMatch.division} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-helvetica text-[11px] uppercase tracking-[0.12em] text-[#fbeee0]/60">
                          {activeMatch.venue}
                        </span>
                        {isFreeHitLive && (
                          <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#f5b942] px-2.5 py-1 font-helvetica text-[10px] font-black uppercase tracking-[0.12em] text-[#0c0908]">
                            ⚡ FREE HIT
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            activeMatch.status === 'LIVE'
                              ? 'bg-[#e0341f] text-[#fbeee0]'
                              : 'bg-[#fbeee0]/15 text-[#fbeee0]'
                          }`}
                        >
                          {activeMatch.status === 'LIVE' && (
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#fbeee0]" />
                          )}
                          {activeMatch.status}
                        </span>
                      </div>
                    </div>

                    {/* Big Scoreboard Headline */}
                    <div className="mt-6 grid grid-cols-1 items-center gap-4 sm:grid-cols-11">
                      <div className="sm:col-span-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: activeTeamAMeta.accent }}
                          />
                          <p className="font-helvetica text-[11px] uppercase tracking-[0.12em] text-[#fbeee0]/60">
                            {activeMatch.teamA.name || activeTeamAMeta.name}
                          </p>
                          <SquadTaglineBadge code={activeMatch.teamA.code} />
                        </div>
                        <div className="mt-2 flex items-baseline gap-3">
                          <span className="font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[38px]">
                            {activeMatch.teamA.code}
                          </span>
                          <span className="font-display text-[36px] font-black leading-none text-[#fde68a] sm:text-[44px]">
                            {activeMatch.teamA.score}
                          </span>
                          {activeMatch.teamA.meta && (
                            <span className="font-helvetica text-[12px] text-[#fbeee0]/65">
                              {activeMatch.teamA.meta}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="hidden text-center font-helvetica text-[11px] font-bold uppercase tracking-[0.18em] text-[#e0341f] sm:col-span-1 sm:block">
                        VS
                      </div>

                      <div className="sm:col-span-5 sm:text-right">
                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          <SquadTaglineBadge code={activeMatch.teamB.code} />
                          <p className="font-helvetica text-[11px] uppercase tracking-[0.12em] text-[#fbeee0]/60">
                            {activeMatch.teamB.name || activeTeamBMeta.name}
                          </p>
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: activeTeamBMeta.accent }}
                          />
                        </div>
                        <div className="mt-2 flex items-baseline gap-3 sm:justify-end">
                          <span className="font-display text-[32px] font-black leading-none text-[#fbeee0] sm:text-[38px]">
                            {activeMatch.teamB.code}
                          </span>
                          <span className="font-display text-[36px] font-black leading-none text-[#fbeee0] sm:text-[44px]">
                            {activeMatch.teamB.score}
                          </span>
                          {activeMatch.teamB.meta && (
                            <span className="font-helvetica text-[12px] text-[#fbeee0]/65">
                              {activeMatch.teamB.meta}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#fbeee0]/10 pt-4">
                      <p className="font-helvetica text-[13px] font-semibold text-[#fde68a]">
                        {formatStatusNote(activeMatch, isFreeHitLive)}
                      </p>
                      {activeMatch.toss && (
                        <p className="font-helvetica text-[12px] text-[#fbeee0]/60">
                          {activeMatch.toss}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* ========================================================
                      SPORT VIEW A: CRICKET (Cricbuzz-Style Live + Full Scorecard)
                     ======================================================== */}
                  {activeMatch.sport === 'Cricket' && activeMatch.liveStrip && (
                    <div className="p-5 sm:p-7">
                      {/* Sub-tabs */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#fbeee0]/15 pb-4">
                        <div className="flex gap-2">
                          {[
                            { id: 'live', label: 'Live & Commentary' },
                            { id: 'scorecard', label: 'Full Scorecard' },
                          ].map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              data-active={cricketTab === tab.id ? 'true' : 'false'}
                              onClick={() => setCricketTab(tab.id)}
                              className="frolic-glass-pill font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>

                        {/* CRR / RRR Strip */}
                        <div className="flex flex-wrap items-center gap-4 font-helvetica text-[11px] uppercase tracking-[0.12em] text-[#fbeee0]/70">
                          {activeMatch.liveStrip.crr && (
                            <span>
                              CRR:{' '}
                              <strong className="text-[#fbeee0]">
                                {activeMatch.liveStrip.crr}
                              </strong>
                            </span>
                          )}
                          {activeMatch.liveStrip.rrr && (
                            <span>
                              RRR:{' '}
                              <strong className="text-[#e0341f]">
                                {activeMatch.liveStrip.rrr}
                              </strong>
                            </span>
                          )}
                          {activeMatch.liveStrip.partnership && (
                            <span>
                              P&apos;SHIP:{' '}
                              <strong className="text-[#fbeee0]">
                                {activeMatch.liveStrip.partnership}
                              </strong>
                            </span>
                          )}
                        </div>
                      </div>

                      {cricketTab === 'live' ? (
                        <div className="mt-6 space-y-6">
                          {/* Live Free Hit Broadcast Banner */}
                          {isFreeHitLive && (
                            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[3px] border border-[#f5b942]/75 bg-[#261a08]/92 px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#f5b942] px-2 py-0.5 font-helvetica text-[10px] font-black uppercase tracking-[0.14em] text-[#0c0908]">
                                  ⚡ FREE HIT
                                </span>
                                <span className="font-helvetica text-[13px] font-bold text-[#fde68a]">
                                  Next Legal Delivery Is A Free Hit
                                </span>
                              </div>
                              <span className="font-helvetica text-[11px] text-[#fbeee0]/75">
                                Only Run Out applies · Wide / No-Ball extends Free Hit
                              </span>
                            </div>
                          )}

                          {/* Recent Balls Strip */}
                          {activeMatch.liveStrip.recentBalls?.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 rounded-[3px] border border-[#fbeee0]/10 bg-[#0c0806]/80 px-4 py-3.5">
                              <span className="mr-2 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/55">
                                RECENT BALLS
                              </span>
                              {activeMatch.liveStrip.recentBalls.map((ball, i) => (
                                <span
                                  key={`${ball}-${i}`}
                                  className={`flex h-8 min-w-[2rem] items-center justify-center whitespace-nowrap rounded-full border px-2.5 font-helvetica text-[11.5px] font-bold ${ballBadgeStyle(ball)}`}
                                >
                                  {ball}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* At the Crease Batters + Current Bowler */}
                          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                            {/* Batters Table */}
                            {activeMatch.liveStrip.batters?.length > 0 && (
                              <div className="overflow-x-auto rounded-[3px] border border-[#fbeee0]/10 bg-[#0c0806]/80">
                                <table className="w-full border-collapse text-left font-helvetica text-[13px]">
                                  <thead>
                                    <tr className="border-b border-[#fbeee0]/10 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                      <th className="px-4 py-3">BATTER</th>
                                      <th className="px-2 py-3 text-right">R</th>
                                      <th className="px-2 py-3 text-right">B</th>
                                      <th className="px-2 py-3 text-right">4s</th>
                                      <th className="px-2 py-3 text-right">6s</th>
                                      <th className="px-4 py-3 text-right">SR</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#fbeee0]/10">
                                    {activeMatch.liveStrip.batters.map((b, idx) => (
                                      <tr key={`${b.name}-${idx}`}>
                                        <td className="px-4 py-3 font-semibold text-[#fbeee0]">
                                          {b.name}
                                          {b.onStrike && (
                                            <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#e0341f]" />
                                          )}
                                        </td>
                                        <td className="px-2 py-3 text-right font-bold text-[#fde68a]">
                                          {b.r}
                                        </td>
                                        <td className="px-2 py-3 text-right text-[#fbeee0]/75">
                                          {b.b}
                                        </td>
                                        <td className="px-2 py-3 text-right text-[#fbeee0]/75">
                                          {b.fours}
                                        </td>
                                        <td className="px-2 py-3 text-right text-[#fbeee0]/75">
                                          {b.sixes}
                                        </td>
                                        <td className="px-4 py-3 text-right text-[#fbeee0]/75">
                                          {b.sr}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}

                            {/* Current Bowler Table */}
                            {activeMatch.liveStrip.bowler && (
                              <div className="overflow-x-auto rounded-[3px] border border-[#fbeee0]/10 bg-[#0c0806]/80">
                                <table className="w-full border-collapse text-left font-helvetica text-[13px]">
                                  <thead>
                                    <tr className="border-b border-[#fbeee0]/10 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                      <th className="px-4 py-3">BOWLER</th>
                                      <th className="px-2 py-3 text-right">O</th>
                                      <th className="px-2 py-3 text-right">M</th>
                                      <th className="px-2 py-3 text-right">R</th>
                                      <th className="px-2 py-3 text-right">W</th>
                                      <th className="px-4 py-3 text-right">ECON</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      <td className="px-4 py-3 font-semibold text-[#fbeee0]">
                                        <span>{activeMatch.liveStrip.bowler.name}</span>
                                        {activeMatch.liveStrip.bowler.nb > 0 && (
                                          <span className="ml-2 inline-block rounded-[2px] border border-[#f5b942]/50 bg-[#f5b942]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#fde68a]">
                                            {activeMatch.liveStrip.bowler.nb} NB
                                          </span>
                                        )}
                                      </td>
                                      <td className="px-2 py-3 text-right text-[#fbeee0]/80">
                                        {activeMatch.liveStrip.bowler.o}
                                      </td>
                                      <td className="px-2 py-3 text-right text-[#fbeee0]/70">
                                        {activeMatch.liveStrip.bowler.m}
                                      </td>
                                      <td className="px-2 py-3 text-right text-[#fbeee0]/80">
                                        {activeMatch.liveStrip.bowler.r}
                                      </td>
                                      <td className="px-2 py-3 text-right font-bold text-[#e0341f]">
                                        {activeMatch.liveStrip.bowler.w}
                                      </td>
                                      <td className="px-4 py-3 text-right text-[#fbeee0]/75">
                                        {activeMatch.liveStrip.bowler.econ}
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>

                          {/* Automated Ball-by-Ball Log */}
                          <div>
                            <p className="mb-3 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                              //BALL-BY-BALL LOG
                            </p>
                            {activeMatch.commentary?.length > 0 ? (
                              <div className="divide-y divide-[#fbeee0]/10 rounded-[3px] border border-[#fbeee0]/10 bg-[#0c0806]/78">
                                {activeMatch.commentary.map((c, idx) => (
                                  <div
                                    key={`${c.over}-${c.ball}-${idx}`}
                                    className="flex items-start gap-4 px-4 py-3.5"
                                  >
                                    <div className="flex shrink-0 items-center gap-2.5 pt-0.5">
                                      <span className="min-w-[2.5rem] font-helvetica text-[12px] font-bold text-[#fbeee0]/70">
                                        {c.over}
                                      </span>
                                      <span
                                        className={`flex h-7 min-w-[1.85rem] items-center justify-center whitespace-nowrap rounded-full border px-2 font-helvetica text-[10.5px] font-bold ${ballBadgeStyle(c.ball)}`}
                                      >
                                        {c.ball}
                                      </span>
                                    </div>
                                    <p className="font-helvetica text-[13px] leading-[1.6] text-[#fbeee0]/85">
                                      {c.text}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="rounded-[3px] border border-[#fbeee0]/10 bg-[#0c0806]/78 px-4 py-5 font-helvetica text-[13px] text-[#fbeee0]/55">
                                Waiting for the first delivery to be logged.
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        /* FULL CRICKET SCORECARD TAB */
                        <div className="mt-6 space-y-6">
                          {activeMatch.innings?.length > 0 ? (
                            <>
                              {/* Innings Switcher */}
                              <div className="flex flex-wrap gap-2">
                                {activeMatch.innings.map((inn, i) => (
                                  <button
                                    key={`${inn.label}-${i}`}
                                    type="button"
                                    data-variant={safeInningsIdx === i ? 'gold-soft' : 'default'}
                                    onClick={() => setInningsIdx(i)}
                                    className="frolic-glass-pill font-helvetica text-[11px] font-semibold uppercase tracking-[0.1em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
                                  >
                                    {inn.label} ({inn.total})
                                  </button>
                                ))}
                              </div>

                              {currentInnings && (
                                <>
                                  {/* Batting Scorecard */}
                                  <div className="overflow-x-auto rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80">
                                    <table className="w-full min-w-[540px] border-collapse text-left font-helvetica text-[13px]">
                                      <thead>
                                        <tr className="border-b border-[#fbeee0]/15 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                          <th className="px-4 py-3">BATTER</th>
                                          <th className="px-4 py-3">DISMISSAL</th>
                                          <th className="px-2 py-3 text-right">R</th>
                                          <th className="px-2 py-3 text-right">B</th>
                                          <th className="px-2 py-3 text-right">4s</th>
                                          <th className="px-2 py-3 text-right">6s</th>
                                          <th className="px-4 py-3 text-right">SR</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-[#fbeee0]/10">
                                        {currentInnings.batting?.map((row, idx) => (
                                          <tr key={`${row.name}-${idx}`}>
                                            <td className="px-4 py-3 font-semibold text-[#fbeee0]">
                                              {row.name}
                                            </td>
                                            <td className="px-4 py-3 text-[12px] text-[#fbeee0]/60">
                                              {row.status}
                                            </td>
                                            <td className="px-2 py-3 text-right font-bold text-[#fde68a]">
                                              {row.r}
                                            </td>
                                            <td className="px-2 py-3 text-right text-[#fbeee0]/75">
                                              {row.b}
                                            </td>
                                            <td className="px-2 py-3 text-right text-[#fbeee0]/75">
                                              {row.fours}
                                            </td>
                                            <td className="px-2 py-3 text-right text-[#fbeee0]/75">
                                              {row.sixes}
                                            </td>
                                            <td className="px-4 py-3 text-right text-[#fbeee0]/75">
                                              {row.sr}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>

                                    <div className="space-y-2 border-t border-[#fbeee0]/15 bg-[#120b09]/75 px-4 py-3.5 font-helvetica text-[12px] text-[#fbeee0]/75">
                                      <div className="flex flex-wrap justify-between gap-2">
                                        <span>
                                          <strong className="text-[#fbeee0]">Extras:</strong>{' '}
                                          {currentInnings.extras || '0'}
                                        </span>
                                        <span>
                                          <strong className="text-[#fbeee0]">Total:</strong>{' '}
                                          <strong className="text-[#fde68a]">
                                            {currentInnings.total}
                                          </strong>{' '}
                                          ({currentInnings.overs})
                                        </span>
                                      </div>
                                      {currentInnings.fallOfWickets?.length > 0 && (
                                        <p>
                                          <strong className="text-[#fbeee0]">Fall of Wickets:</strong>{' '}
                                          {currentInnings.fallOfWickets.join(' · ')}
                                        </p>
                                      )}
                                      {currentInnings.didNotBat && (
                                        <p>
                                          <strong className="text-[#fbeee0]">Yet to Bat:</strong>{' '}
                                          {currentInnings.didNotBat}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  {/* Bowling Scorecard */}
                                  {currentInnings.bowling?.length > 0 && (
                                    <div className="overflow-x-auto rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80">
                                      <table className="w-full min-w-[460px] border-collapse text-left font-helvetica text-[13px]">
                                        <thead>
                                          <tr className="border-b border-[#fbeee0]/15 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                            <th className="px-4 py-3">BOWLER</th>
                                            <th className="px-3 py-3 text-right">O</th>
                                            <th className="px-3 py-3 text-right">M</th>
                                            <th className="px-3 py-3 text-right">R</th>
                                            <th className="px-3 py-3 text-right">W</th>
                                            <th className="px-4 py-3 text-right">ECON</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#fbeee0]/10">
                                          {currentInnings.bowling.map((row, idx) => (
                                            <tr key={`${row.name}-${idx}`}>
                                              <td className="px-4 py-3 font-semibold text-[#fbeee0]">
                                                <span>{row.name}</span>
                                                {row.nb > 0 && (
                                                  <span className="ml-2 inline-block rounded-[2px] border border-[#f5b942]/50 bg-[#f5b942]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#fde68a]">
                                                    {row.nb} NB
                                                  </span>
                                                )}
                                              </td>
                                              <td className="px-3 py-3 text-right text-[#fbeee0]/80">
                                                {row.o}
                                              </td>
                                              <td className="px-3 py-3 text-right text-[#fbeee0]/70">
                                                {row.m}
                                              </td>
                                              <td className="px-3 py-3 text-right text-[#fbeee0]/80">
                                                {row.r}
                                              </td>
                                              <td className="px-3 py-3 text-right font-bold text-[#e0341f]">
                                                {row.w}
                                              </td>
                                              <td className="px-4 py-3 text-right text-[#fbeee0]/75">
                                                {row.econ}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}
                                </>
                              )}
                            </>
                          ) : (
                            <div className="rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80 px-4 py-5 font-helvetica text-[13px] text-[#fbeee0]/55">
                              Full innings scorecard will populate once play begins.
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ========================================================
                      SPORT VIEW B: FOOTBALL (Goal Scorers & Clock)
                     ======================================================== */}
                  {activeMatch.sport === 'Football' && activeMatch.football && (
                    <div className="p-5 sm:p-7">
                      <p className="mb-3 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                        //GOAL SCORERS ({activeFootballClockLabel})
                      </p>
                      {activeMatch.football.events?.length > 0 ? (
                        <div className="divide-y divide-[#fbeee0]/10 rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80">
                          {activeMatch.football.events.map((ev, idx) => {
                            const teamMeta = getSquadMeta(ev.team);
                            return (
                              <div
                                key={`${ev.min}-${ev.player}-${idx}`}
                                className="flex flex-wrap items-center gap-3 px-4 py-3.5"
                              >
                                <span className="w-10 shrink-0 font-display text-[17px] font-black text-[#e0341f]">
                                  {ev.min}
                                </span>
                                <span
                                  className="shrink-0 rounded-[2px] border px-2 py-0.5 font-helvetica text-[10px] font-semibold uppercase tracking-[0.1em]"
                                  style={{
                                    borderColor: teamMeta.badgeBorder,
                                    backgroundColor: teamMeta.badgeBg,
                                    color: teamMeta.badgeText,
                                  }}
                                >
                                  {ev.team}
                                </span>
                                <p className="font-helvetica text-[13px] font-semibold text-[#fbeee0]">
                                  ⚽ {ev.player}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80 px-4 py-5 font-helvetica text-[13px] text-[#fbeee0]/55">
                          No goals scored yet.
                        </div>
                      )}
                    </div>
                  )}

                  {/* ========================================================
                      SPORT VIEW C: BASKETBALL (Quarter Grid + Optional Top Scorers)
                     ======================================================== */}
                  {activeMatch.sport === 'Basketball' && activeMatch.basketball && (
                    <div className="space-y-7 p-5 sm:p-7">
                      <div>
                        <p className="mb-3 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                          //QUARTER-BY-QUARTER ({activeBasketballClockLabel})
                        </p>
                        <div className="overflow-x-auto rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80">
                          <table className="w-full border-collapse text-left font-helvetica text-[13px]">
                            <thead>
                              <tr className="border-b border-[#fbeee0]/15 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                <th className="px-4 py-3">SQUAD</th>
                                {activeMatch.basketball.quarters?.map((q) => (
                                  <th key={q.q} className="px-3 py-3 text-center">
                                    {q.q}
                                  </th>
                                ))}
                                <th className="px-4 py-3 text-right text-[#fde68a]">TOTAL</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#fbeee0]/10">
                              <tr>
                                <td className="px-4 py-3 font-display text-[17px] font-black text-[#fbeee0]">
                                  <span className="inline-flex items-center gap-2">
                                    <span
                                      aria-hidden="true"
                                      className="h-2 w-2 shrink-0 rounded-full"
                                      style={{ backgroundColor: activeTeamAMeta.accent }}
                                    />
                                    {activeMatch.teamA.code}
                                  </span>
                                </td>
                                {activeMatch.basketball.quarters?.map((q) => (
                                  <td key={q.q} className="px-3 py-3 text-center text-[#fbeee0]/80">
                                    {q.a}
                                  </td>
                                ))}
                                <td className="px-4 py-3 text-right font-display text-[20px] font-black text-[#fde68a]">
                                  {activeMatch.teamA.score}
                                </td>
                              </tr>
                              <tr>
                                <td className="px-4 py-3 font-display text-[17px] font-black text-[#fbeee0]">
                                  <span className="inline-flex items-center gap-2">
                                    <span
                                      aria-hidden="true"
                                      className="h-2 w-2 shrink-0 rounded-full"
                                      style={{ backgroundColor: activeTeamBMeta.accent }}
                                    />
                                    {activeMatch.teamB.code}
                                  </span>
                                </td>
                                {activeMatch.basketball.quarters?.map((q) => (
                                  <td key={q.q} className="px-3 py-3 text-center text-[#fbeee0]/80">
                                    {q.b}
                                  </td>
                                ))}
                                <td className="px-4 py-3 text-right font-display text-[20px] font-black text-[#fbeee0]">
                                  {activeMatch.teamB.score}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {activeMatch.basketball.scorers?.length > 0 && (
                        <div>
                          <p className="mb-3 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                            //TOP SCORERS
                          </p>
                          <div className="overflow-x-auto rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80">
                            <table className="w-full border-collapse text-left font-helvetica text-[13px]">
                              <thead>
                                <tr className="border-b border-[#fbeee0]/15 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                  <th className="px-4 py-3">PLAYER</th>
                                  <th className="px-3 py-3">SQUAD</th>
                                  <th className="px-4 py-3 text-right">PTS</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#fbeee0]/10">
                                {activeMatch.basketball.scorers.map((p, idx) => {
                                  const pMeta = getSquadMeta(p.squad);
                                  return (
                                    <tr key={`${p.squad}-${p.name}-${idx}`}>
                                      <td className="px-4 py-3 font-semibold text-[#fbeee0]">
                                        {p.name}
                                      </td>
                                      <td
                                        className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]"
                                        style={{ color: pMeta.badgeText }}
                                      >
                                        {p.squad}
                                      </td>
                                      <td className="px-4 py-3 text-right font-bold text-[#fde68a]">
                                        {p.pts}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ========================================================
                      SPORT VIEW D: VOLLEYBALL (Set Grid + Summary Strip)
                     ======================================================== */}
                  {activeMatch.sport === 'Volleyball' && activeMatch.volleyball && (
                    <div className="space-y-5 p-5 sm:p-7">
                      <div>
                        <p className="mb-3 font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                          //SET-BY-SET SCORECARD
                        </p>
                        <div className="overflow-x-auto rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80">
                          <table className="w-full border-collapse text-left font-helvetica text-[13px]">
                            <thead>
                              <tr className="border-b border-[#fbeee0]/15 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/55">
                                <th className="px-4 py-3">SQUAD</th>
                                {activeMatch.volleyball.sets?.map((s) => (
                                  <th key={s.label} className="px-3 py-3 text-center">
                                    {s.label}
                                  </th>
                                ))}
                                <th className="px-4 py-3 text-right text-[#fde68a]">SETS</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#fbeee0]/10">
                              <tr>
                                <td className="px-4 py-3 font-display text-[17px] font-black text-[#fbeee0]">
                                  <span className="inline-flex items-center gap-2">
                                    <span
                                      aria-hidden="true"
                                      className="h-2 w-2 shrink-0 rounded-full"
                                      style={{ backgroundColor: activeTeamAMeta.accent }}
                                    />
                                    {activeMatch.teamA.code}
                                  </span>
                                </td>
                                {activeMatch.volleyball.sets?.map((s) => (
                                  <td
                                    key={s.label}
                                    className={`px-3 py-3 text-center font-semibold ${
                                      s.a > s.b ? 'text-[#fde68a]' : 'text-[#fbeee0]/65'
                                    }`}
                                  >
                                    {s.a}
                                  </td>
                                ))}
                                <td className="px-4 py-3 text-right font-display text-[20px] font-black text-[#fde68a]">
                                  {activeMatch.teamA.score}
                                </td>
                              </tr>
                              <tr>
                                <td className="px-4 py-3 font-display text-[17px] font-black text-[#fbeee0]">
                                  <span className="inline-flex items-center gap-2">
                                    <span
                                      aria-hidden="true"
                                      className="h-2 w-2 shrink-0 rounded-full"
                                      style={{ backgroundColor: activeTeamBMeta.accent }}
                                    />
                                    {activeMatch.teamB.code}
                                  </span>
                                </td>
                                {activeMatch.volleyball.sets?.map((s) => (
                                  <td
                                    key={s.label}
                                    className={`px-3 py-3 text-center font-semibold ${
                                      s.b > s.a ? 'text-[#fde68a]' : 'text-[#fbeee0]/65'
                                    }`}
                                  >
                                    {s.b}
                                  </td>
                                ))}
                                <td className="px-4 py-3 text-right font-display text-[20px] font-black text-[#fbeee0]">
                                  {activeMatch.teamB.score}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 font-helvetica text-[11px] uppercase tracking-[0.12em]">
                          <span className="text-[#fbeee0]/50">SET FORMAT:</span>
                          <span className="font-semibold text-[#fbeee0]">
                            Best of 3 · 25 Points / Set
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-helvetica text-[11px] uppercase tracking-[0.12em]">
                          <span className="text-[#fbeee0]/50">MATCH STATUS:</span>
                          <span className="font-semibold text-[#fde68a]">
                            {activeMatch.statusNote}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ==============================================================
                RIGHT 4 COLS: LIVE CAMPUS BROADCAST & ANNOUNCEMENTS FEED
               ============================================================== */}
            <aside
              aria-label="Official Broadcast Feed"
              className="overflow-hidden rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/86 backdrop-blur-md lg:col-span-4"
              style={{ boxShadow: '0 16px 38px rgba(0, 0, 0, 0.42)' }}
            >
              {/* Crisp 2px Top Broadcast Accent */}
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-[#e0341f]"
              />

              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3 border-b border-[#fbeee0]/12 pb-4">
                  <div>
                    <p
                      className="font-helvetica font-semibold uppercase text-[#e0341f]"
                      style={{
                        fontSize: '10px',
                        letterSpacing: '0.16em',
                      }}
                    >
                      //OFFICIAL WIRE
                    </p>
                    <h2
                      className="mt-1.5 font-display font-black text-[#fbeee0]"
                      style={{
                        fontSize: 'clamp(22px, 1.55vw, 28px)',
                        lineHeight: 1.05,
                        letterSpacing: '-0.025em',
                      }}
                    >
                      Campus Feed
                    </h2>
                  </div>

                  <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-[2px] border border-[#e0341f]/35 bg-[#e0341f]/12 px-2.5 py-1 font-helvetica text-[9px] font-semibold uppercase tracking-[0.14em] text-[#fbeee0]/90">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e0341f]" />
                    LIVE DESK
                  </span>
                </div>

                {/* Unified Announcements Stream */}
                <div className="mt-4 space-y-3.5">
                  {allAnnouncements.length > 0 ? (
                    allAnnouncements.map((item) => (
                      <article
                        key={item.id}
                        className={`rounded-[3px] border border-l-[2px] p-4 transition-colors duration-200 ${
                          item.pinned
                            ? 'border-[#e0341f]/35 border-l-[#e0341f] bg-[#160c0a]/90'
                            : 'border-[#fbeee0]/12 border-l-[#fbeee0]/40 bg-[#0c0806]/82 hover:border-[#fbeee0]/24'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-[2px] px-2 py-0.5 font-helvetica text-[9px] font-semibold uppercase tracking-[0.13em] ${
                              item.pinned
                                ? 'bg-[#e0341f] text-[#fbeee0]'
                                : 'border border-[#fbeee0]/18 bg-[#fbeee0]/8 text-[#fde68a]'
                            }`}
                          >
                            {item.pinned ? '★ PINNED' : 'UPDATE'}
                          </span>
                          <span className="font-helvetica text-[10px] font-medium uppercase tracking-[0.1em] text-[#fbeee0]/50">
                            {formatFeedTimestamp(item)}
                          </span>
                        </div>

                        <h3
                          className="mt-2.5 font-helvetica font-bold text-[#fbeee0]"
                          style={{
                            fontSize: '15.5px',
                            lineHeight: 1.32,
                            letterSpacing: '-0.01em',
                          }}
                        >
                          {item.title}
                        </h3>

                        <p
                          className="mt-1.5 font-helvetica text-[#fbeee0]/72"
                          style={{
                            fontSize: '13px',
                            lineHeight: 1.58,
                          }}
                        >
                          {item.body}
                        </p>

                        {item.venue && (
                          <div className="mt-3 flex items-center gap-2 border-t border-[#fbeee0]/8 pt-2.5">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e0341f]"
                            />
                            <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.13em] text-[#e0341f]">
                              {item.venue}
                            </p>
                          </div>
                        )}
                      </article>
                    ))
                  ) : (
                    <div className="rounded-[3px] border border-[#fbeee0]/12 bg-[#0c0806]/82 px-4 py-6 text-center font-helvetica text-[13px] text-[#fbeee0]/60">
                      No official campus announcements posted yet.
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </section>
      </div>

      {/* 4. CLIMAX BANNER */}
      <section
        aria-label="Check Overall Standings on the Leaderboard"
        className="live-section-reveal relative z-10 border-t border-[#fbeee0]/15 bg-[#0c0908]/45 pt-[clamp(48px,5.8vw,96px)] pb-[clamp(44px,5vw,84px)] backdrop-blur-sm"
      >
        <div
          className="mx-auto w-full max-w-[1960px]"
          style={{ paddingInline: 'clamp(20px, 4.6vw, 94px)' }}
        >
          <div className="flex justify-center">
            <Link
              to="/leaderboard"
              aria-label="Open overall FROLIC 2026 Leaderboard"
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
                LIVE@THEARENA
              </span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-helvetica text-[11px] font-medium uppercase tracking-[0.14em] text-[#fbeee0]/65 sm:text-[12px]">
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