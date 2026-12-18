import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HERO_VIDEO_SOURCES = [
  '/assets/media/torch-handoff-loop.mp4',
  '/assets/media/torch-handoff-loop.webm',
];

const POSTER_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

// 6 Arena Chapters — zero hardcoded dates or guessed clock timings
const ARENA_CHAPTERS = [
  {
    index: '/01',
    id: 'opening-ceremony',
    shortLabel: 'Opening',
    title: 'Opening Ceremony',
    subtitle: 'Inauguration · Pom-Pom Dance · Chief Guest Address',
    venue: 'Main Ground, RVSCET',
    metaLabel: 'CONTINGENTS',
    metaValue: '8 Branches · 6 Squads',
    lead: 'The morning that officially kicks off FROLIC ’26 — high-energy opening performances and inspiring words before the first whistle blows.',
    description:
      'Students and faculty from all eight branches gather at the Main Ground for the official inauguration of FROLIC 2026. The ceremony opens with an energetic pom-pom dance performance, followed by a brief address from the Chief Guests and college officials before the grounds open for three days of inter-branch competition.',
    milestones: [
      { step: 'SEGMENT 01', label: 'Opening Ceremony Assembly' },
      { step: 'SEGMENT 02', label: 'Pom-Pom Dance Performance' },
      { step: 'SEGMENT 03', label: 'Chief Guest & Officials Address' },
    ],
    ctaLabel: 'View Match Schedule',
    ctaTo: '/schedule',
  },
  {
    index: '/02',
    id: 'main-ground',
    shortLabel: 'Main Ground',
    title: 'Main Ground Showdowns',
    subtitle: 'Cricket · Football · Tug of War',
    venue: 'Main Ground, RVSCET',
    metaLabel: 'STAKES',
    metaValue: 'Winner (×4) · Runner-Up (×2)',
    lead: 'The loudest touchlines on campus — heavy turf battles where branch pride is decided in front of the entire college.',
    description:
      'Built for roaring sidelines and high-pressure finishes. Six inter-branch squads collide in knockout Cricket and high-intensity Football matches, capped by raw collective grit in Tug of War — the single heaviest points swing on the overall leaderboard.',
    sports: [
      {
        id: 'cricket',
        name: 'Cricket',
        division: "Men's / Open",
        format: 'Knockout · 11 Players',
        ruleNote:
          'Knockout inter-branch bracket awarding Winner (4 × 11 = 44 pts) and Runner-Up (2 × 11 = 22 pts) toward the overall leaderboard.',
        venue: 'Main Ground Pitch',
        basePath: '/images/posters/cricket',
      },
      {
        id: 'football',
        name: 'Football',
        division: "Men's / Open",
        format: 'Knockout · 11 Players',
        ruleNote:
          'Knockout inter-branch bracket awarding Winner (4 × 11 = 44 pts) and Runner-Up (2 × 11 = 22 pts) toward the overall leaderboard.',
        venue: 'Main Ground Turf',
        basePath: '/images/posters/football',
      },
      {
        id: 'tug-of-war',
        name: 'Tug of War',
        division: "Men's / Open",
        format: 'Knockout · 10 Players',
        ruleNote:
          'Knockout pulls awarding Winner (4 × 10 = 40 pts) and Runner-Up (2 × 10 = 20 pts) toward the overall leaderboard.',
        venue: 'Main Ground Center',
        basePath: '/images/posters/tug-of-war',
      },
    ],
    ctaLabel: 'View Ground Fixtures',
    ctaTo: '/schedule',
  },
  {
    index: '/03',
    id: 'court-battles',
    shortLabel: 'Courts',
    title: 'Court Battles',
    subtitle: 'Basketball · Volleyball · Badminton (Doubles)',
    venue: 'RVSCET Campus Courts',
    metaLabel: 'STAKES',
    metaValue: 'Winner (×4) · Runner-Up (×2)',
    lead: 'Fast breaks, thunderous spikes, and razor-thin rallies where momentum flips in a single point.',
    description:
      'Every court stays packed from opening rounds to championship finals. Branches field sharp squads across full-court Basketball, high-flying Volleyball, and lightning-reflex Badminton doubles (2v2) — rewarding tight teamwork and relentless stamina.',
    sports: [
      {
        id: 'basketball',
        name: 'Basketball',
        division: 'Boys & Girls',
        format: 'Knockout · 5 Players',
        ruleNote:
          'Separate Boys and Girls knockout brackets awarding Winner (4 × 5 = 20 pts) and Runner-Up (2 × 5 = 10 pts) per division.',
        venue: 'Basketball Court',
        basePath: '/images/posters/basketball',
      },
      {
        id: 'volleyball',
        name: 'Volleyball',
        division: 'Boys & Girls',
        format: 'Best of 3 Sets · 25 Pts/Set',
        ruleNote:
          'First to 2 sets wins; every set — including the 3rd decider set if tied 1–1 — is played to 25 points. Awards Winner (24 pts) and Runner-Up (12 pts) per division.',
        venue: 'Volleyball Court',
        basePath: '/images/posters/volleyball',
      },
      {
        id: 'badminton',
        name: 'Badminton (Doubles)',
        division: 'Boys & Girls',
        format: 'Doubles (2v2) · Knockout',
        ruleNote:
          '2v2 Doubles knockout brackets only for both Boys and Girls; awards Winner (4 × 2 = 8 pts) and Runner-Up (2 × 2 = 4 pts) per division.',
        venue: 'Badminton Court',
        basePath: '/images/posters/badminton',
      },
    ],
    ctaLabel: 'View Court Schedule',
    ctaTo: '/schedule',
  },
  {
    index: '/04',
    id: 'track-and-field',
    shortLabel: 'Track & Field',
    title: 'Track & Field',
    subtitle: 'Athletics (100m · 400m · 4×100m Relay) · Shot Put',
    venue: 'Athletics Track & Throwing Circle',
    metaLabel: 'SCORING',
    metaValue: '1st (×4) · 2nd (×2) · 3rd (×1)',
    lead: 'Pure speed, explosive launch, and raw strength — measured down to the last hundredth of a second and centimeter.',
    description:
      'No teammates to hide behind once the starter pistol cracks. Sprinters tear down the 100m, 400m, and 4×100m relay lanes across Boys and Girls divisions while field athletes chase podium marks in the Shot Put throwing circle, stacking 1st, 2nd, and 3rd medal points for their branch.',
    sports: [
      {
        id: 'athletics',
        name: 'Athletics',
        division: 'Boys & Girls',
        format: '100m · 400m · 4×100m Relay',
        ruleNote:
          'Includes 100m, 400m, and 4×100m Relay for both Boys and Girls; awards 1st (×4), 2nd (×2), and 3rd (×1) points per athlete.',
        venue: 'Campus Track',
        basePath: '/images/posters/athletics',
      },
      {
        id: 'shot-put',
        name: 'Shot Put',
        division: "Men's / Open",
        format: 'Field Final · 1st / 2nd / 3rd',
        ruleNote:
          'Awards 1st (4 pts), 2nd (2 pts), and 3rd (1 pt) leaderboard points for branch standings.',
        venue: 'Throwing Circle',
        basePath: '/images/posters/shot-put',
      },
    ],
    ctaLabel: 'View Track Schedule',
    ctaTo: '/schedule',
  },
  {
    index: '/05',
    id: 'indoor-arena',
    shortLabel: 'Indoor & Creative',
    title: 'Indoor, Mind & Creative',
    subtitle: 'Chess · Carrom (Doubles) · Table Tennis · Face Painting',
    venue: 'Indoor Hall, Common Room & Fine Arts Zone',
    metaLabel: 'DISCIPLINE',
    metaValue: 'Knockout & Creative',
    lead: 'Ice-cold nerves under silent roofs and bold canvas artistry — where strategy, touch, and branch expression turn the standings.',
    description:
      'Away from the roar of the main ground, the Indoor Arena turns into a pressure cooker. Tactical endgames in Chess, surgical 2v2 Doubles striker shots on the Carrom board, and blistering Table Tennis rallies pair with the Open Face Painting competition — where artists transform a face using paint around any theme or design for 1st, 2nd, and 3rd podium points.',
    sports: [
      {
        id: 'chess',
        name: 'Chess',
        division: 'Boys & Girls',
        format: 'Rapid · Knockout',
        ruleNote:
          'Separate Boys and Girls knockout brackets; awards Winner (4 pts) and Runner-Up (2 pts) per division.',
        venue: 'Indoor Hall',
        basePath: '/images/posters/chess',
      },
      {
        id: 'carrom',
        name: 'Carrom (Doubles)',
        division: 'Boys & Girls',
        format: 'Doubles (2v2) · Knockout',
        ruleNote:
          '2v2 Doubles knockout brackets only for both Boys and Girls; awards Winner (4 × 2 = 8 pts) and Runner-Up (2 × 2 = 4 pts) per division.',
        venue: 'Common Room',
        basePath: '/images/posters/carrom',
      },
      {
        id: 'table-tennis',
        name: 'Table Tennis',
        division: 'Boys & Girls',
        format: 'Knockout · Singles',
        ruleNote:
          'Separate Boys and Girls knockout brackets; awards Winner (4 pts) and Runner-Up (2 pts) per division.',
        venue: 'TT Arena',
        basePath: '/images/posters/table-tennis',
      },
      {
        id: 'face-painting',
        name: 'Face Painting',
        division: 'Open',
        format: 'Theme Design · 1st / 2nd / 3rd',
        ruleNote:
          'Open-category creative event judged on theme, craft, and visual impact; awards 1st (4 pts), 2nd (2 pts), and 3rd (1 pt) directly to the branch total.',
        venue: 'Fine Arts / Student Activity Zone',
        basePath: '/images/posters/face-painting',
      },
    ],
    ctaLabel: 'View Indoor & Creative Schedule',
    ctaTo: '/schedule',
  },
  {
    index: '/06',
    id: 'closing-ceremony',
    shortLabel: 'Closing',
    title: 'Closing & Trophy Night',
    subtitle: 'Grand Finals · Medal Tally · Overall Championship',
    venue: 'Main Ground, RVSCET',
    metaLabel: 'GRAND PRIZE',
    metaValue: 'FROLIC ’26 Rolling Trophy',
    lead: 'The concluding showcase of the festival — when every medal is tallied and one branch lifts the FROLIC ’26 Championship Trophy.',
    description:
      'Once the final championship whistles settle, all eight branches gather back at the Main Ground for the closing showcase. Individual MVPs, Best Athletes, and medalists are felicitated before the final leaderboard locks and the overall Inter-Branch Trophy is handed over.',
    milestones: [
      { step: 'SEGMENT 01', label: 'Championship Grand Finals' },
      { step: 'SEGMENT 02', label: 'Medal & MVP Felicitations' },
      { step: 'SEGMENT 03', label: 'Overall Trophy Presentation' },
    ],
    ctaLabel: 'Track Live Leaderboard',
    ctaTo: '/leaderboard',
  },
];

function PosterThumb({
  basePath,
  alt,
  fallbackLabel = 'FROLIC ’26',
  fit = 'cover',
  className = '',
}) {
  const [extIdx, setExtIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  const handleError = () => {
    if (extIdx < POSTER_EXTENSIONS.length - 1) {
      setExtIdx((prev) => prev + 1);
    } else {
      setImgFailed(true);
    }
  };

  if (imgFailed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full flex-col justify-between p-4 text-left ${className}`}
        style={{
          background:
            'radial-gradient(circle at 80% 18%, rgba(224, 52, 31, 0.34), rgba(20, 14, 12, 0.96) 70%, #0c0908 100%)',
        }}
      >
        <span className="font-helvetica text-[9px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
          //FROLIC ’26
        </span>
        <div>
          <p className="font-display text-lg font-black uppercase leading-tight text-[#fbeee0]">
            {fallbackLabel}
          </p>
          <p className="mt-1 font-helvetica text-[10px] uppercase tracking-[0.12em] text-[#fbeee0]/55">
            RVSCET Arena
          </p>
        </div>
      </div>
    );
  }

  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <img
      src={`${basePath}${POSTER_EXTENSIONS[extIdx]}`}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={handleError}
      className={`${fitClass} object-center ${className}`}
    />
  );
}

export default function Events() {
  const pageRef = useRef(null);
  const videoRef = useRef(null);
  const [videoIdx, setVideoIdx] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  const [activePoster, setActivePoster] = useState(null);
  const [arenaHovered, setArenaHovered] = useState(false);

  const activeVideoSrc = HERO_VIDEO_SOURCES[videoIdx];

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

  // GSAP ScrollTrigger editorial reveal
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.events-hero-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('.events-chapter-row').forEach((row) => {
        gsap.from(row, {
          y: 34,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: row,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.from('.events-arena-banner', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.events-arena-banner',
          start: 'top 88%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Lightbox Escape key + scroll lock
  useEffect(() => {
    if (!activePoster) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActivePoster(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePoster]);

  const scrollToChapter = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: 'smooth' });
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

      {/* Main Content Container */}
      <div
        className="relative z-10 mx-auto w-full max-w-[1960px]"
        style={{
          paddingInline: 'clamp(20px, 4.6vw, 94px)',
          paddingTop: 'clamp(92px, 8vw, 144px)',
        }}
      >
        {/* 1. HERO HEADER */}
        <header
          style={{
            paddingBottom: 'clamp(40px, 4.4vw, 76px)',
          }}
        >
          <p
            className="events-hero-reveal relative z-10 font-helvetica font-medium uppercase text-[#e0341f]"
            style={{
              fontSize: 'clamp(11px, 0.82vw, 15px)',
              letterSpacing: '0.14em',
            }}
          >
            //THE ARENA LINEUP · RVSCET JAMSHEDPUR
          </p>

          <h1
            className="events-hero-reveal relative font-display font-black text-[#fbeee0]"
            style={{
              fontSize: 'clamp(72px, 13vw, 224px)',
              lineHeight: 0.98,
              letterSpacing: '-0.055em',
              marginTop: 'clamp(30px, 3vw, 52px)',
              paddingTop: '0.04em',
              textShadow: '0 14px 48px rgba(0, 0, 0, 0.6)',
            }}
          >
            Events
          </h1>

          <p
            className="events-hero-reveal font-helvetica uppercase text-[#fbeee0]/65"
            style={{
              fontSize: 'clamp(10px, 0.78vw, 13.5px)',
              letterSpacing: '0.14em',
              marginTop: 'clamp(22px, 2.2vw, 36px)',
            }}
          >
            SIX CHAPTERS · FOURTEEN EVENTS · EIGHT BRANCHES · SIX SQUADS
          </p>

          <p
            className="events-hero-reveal max-w-[920px] font-helvetica font-normal text-[#fbeee0]"
            style={{
              fontSize: 'clamp(20px, 2.35vw, 40px)',
              lineHeight: 1.26,
              letterSpacing: '-0.015em',
              marginTop: 'clamp(24px, 2.4vw, 40px)',
            }}
          >
            FROLIC 2026 is three days of relentless inter-branch rivalry at
            RVSCET Jamshedpur — eight branches, six arena chapters, and one
            overall championship trophy.
          </p>

          {/* Frosted Glass Chapter Jump Rail */}
          <nav
            aria-label="Jump to event chapter"
            className="events-hero-reveal flex flex-wrap items-center gap-2.5"
            style={{ marginTop: 'clamp(28px, 2.8vw, 46px)' }}
          >
            {ARENA_CHAPTERS.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => scrollToChapter(chapter.id)}
                className="frolic-glass-pill gap-2 font-helvetica text-[11px] font-medium uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
              >
                <span className="font-semibold text-[#e0341f]">
                  {chapter.index}
                </span>
                <span>{chapter.shortLabel}</span>
              </button>
            ))}
          </nav>
        </header>

        {/* SPIRIT-Style Double Hairline Divider */}
        <div
          aria-hidden="true"
          className="h-[14px] w-full border-y border-[#fbeee0]/15"
        />

        {/* 2. SIX NUMBERED ARENA CHAPTERS (/01 – /06) */}
        <section
          aria-label="FROLIC 2026 Event Chapters"
          className="space-y-6 py-[clamp(44px,4.8vw,82px)] sm:space-y-8"
        >
          {ARENA_CHAPTERS.map((chapter) => (
            <article
              key={chapter.id}
              id={chapter.id}
              className="events-chapter-row relative rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/84 p-6 backdrop-blur-md sm:p-8 lg:p-10"
              style={{ boxShadow: '0 16px 40px rgba(0, 0, 0, 0.42)' }}
            >
              <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-[clamp(32px,4.5vw,84px)]">
                {/* LEFT COLUMN: Index, Massive Title, Subtitle, Venue & Stakes */}
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <span
                      className="block font-helvetica font-semibold tracking-[0.08em] text-[#e0341f]"
                      style={{ fontSize: 'clamp(12px, 0.85vw, 15px)' }}
                    >
                      {chapter.index}
                    </span>

                    <h2
                      className="font-display font-black text-[#fbeee0]"
                      style={{
                        fontSize: 'clamp(34px, 3.8vw, 66px)',
                        lineHeight: 0.98,
                        letterSpacing: '-0.03em',
                        marginTop: 'clamp(10px, 1vw, 18px)',
                      }}
                    >
                      {chapter.title}
                    </h2>

                    <p
                      className="mt-3 font-helvetica text-[#fbeee0]/60"
                      style={{ fontSize: 'clamp(13px, 0.95vw, 16px)' }}
                    >
                      {chapter.subtitle}
                    </p>
                  </div>

                  {/* Clean 2-Column Meta Strip (No hardcoded/guessed dates) */}
                  <dl className="mt-8 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[#fbeee0]/10 pt-5 sm:grid-cols-2 lg:mt-10">
                    <div>
                      <dt className="font-helvetica text-[10px] font-medium uppercase tracking-[0.14em] text-[#e0341f]">
                        VENUE
                      </dt>
                      <dd className="mt-1 font-helvetica text-[13px] font-semibold text-[#fbeee0] sm:text-[14px]">
                        {chapter.venue}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-helvetica text-[10px] font-medium uppercase tracking-[0.14em] text-[#e0341f]">
                        {chapter.metaLabel}
                      </dt>
                      <dd className="mt-1 font-helvetica text-[13px] font-semibold text-[#fbeee0]/90 sm:text-[14px]">
                        {chapter.metaValue}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* RIGHT COLUMN: Editorial Lead, Description & Interactive Poster Cards / Milestones */}
                <div className="flex flex-col justify-between lg:col-span-7 lg:pt-6">
                  <div>
                    <p
                      className="font-helvetica font-medium leading-[1.35] text-[#fbeee0]"
                      style={{ fontSize: 'clamp(18px, 1.45vw, 24px)' }}
                    >
                      {chapter.lead}
                    </p>

                    <p
                      className="mt-4 max-w-[68ch] font-helvetica leading-[1.68] text-[#fbeee0]/70"
                      style={{ fontSize: 'clamp(14px, 0.96vw, 16px)' }}
                    >
                      {chapter.description}
                    </p>
                  </div>

                  {/* Interactive Custom Sport Poster Strip (for competitive chapters /02–/05) */}
                  {chapter.sports && (
                    <div
                      className={`mt-7 grid grid-cols-1 gap-3.5 ${
                        chapter.sports.length === 2
                          ? 'sm:grid-cols-2'
                          : chapter.sports.length === 4
                            ? 'sm:grid-cols-2 xl:grid-cols-4'
                            : 'sm:grid-cols-3'
                      }`}
                    >
                      {chapter.sports.map((sport) => (
                        <button
                          key={sport.id}
                          type="button"
                          onClick={() => setActivePoster(sport)}
                          className="frolic-glass-card group/card flex items-center gap-3.5 transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f] sm:flex-col sm:items-stretch sm:gap-2.5"
                          style={{ padding: '10px' }}
                        >
                          <div className="relative aspect-[3/4] w-[62px] shrink-0 overflow-hidden rounded-[2px] bg-[#0c0908] sm:w-full">
                            <PosterThumb
                              basePath={sport.basePath}
                              alt={`${sport.name} — FROLIC 2026 Poster`}
                              fallbackLabel={sport.name}
                              fit="cover"
                              className="h-full w-full transition-transform duration-500 ease-out group-hover/card:scale-[1.05]"
                            />
                            <span className="pointer-events-none absolute right-2 top-2 rounded-[2px] bg-[#0c0908]/85 px-1.5 py-0.5 font-helvetica text-[9px] font-semibold uppercase tracking-[0.1em] text-[#fbeee0]/90 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/card:opacity-100">
                              View
                            </span>
                          </div>

                          <div className="min-w-0 flex-1 px-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate font-display text-[17px] font-bold tracking-[-0.01em] text-[#fbeee0]">
                                {sport.name}
                              </span>
                              <span className="shrink-0 font-helvetica text-[11px] text-[#e0341f] transition-transform duration-200 group-hover/card:translate-x-0.5">
                                ↗
                              </span>
                            </div>
                            {sport.division && (
                              <p className="mt-1 font-helvetica text-[10px] font-semibold uppercase tracking-[0.1em] text-[#e0341f]">
                                {sport.division}
                              </p>
                            )}
                            <p className="mt-0.5 truncate font-helvetica text-[11px] text-[#fbeee0]/60">
                              {sport.format}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Ceremony Sequence Strip (No guessed clock times) */}
                  {chapter.milestones && (
                    <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {chapter.milestones.map((item) => (
                        <div
                          key={item.label}
                          className="rounded-[3px] border border-[#fbeee0]/15 bg-[#0c0806]/82 px-4 py-3.5"
                        >
                          <span className="block font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                            {item.step}
                          </span>
                          <span className="mt-1.5 block font-helvetica text-[13px] font-medium leading-snug text-[#fbeee0]/90">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Action Row */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#fbeee0]/10 pt-4">
                    <Link
                      to={chapter.ctaTo}
                      className="inline-flex items-center gap-2 font-helvetica text-[12px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0]/85 transition-colors hover:text-[#e0341f]"
                    >
                      <span>{chapter.ctaLabel}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      </div>

      {/* 3. FULL-FIT CRIMSON CLIMAX BANNER */}
      <section
        aria-label="Join FROLIC 2026"
        className="events-arena-banner relative z-10 border-t border-[#fbeee0]/15 bg-[#0c0908]/45 pt-[clamp(48px,5.8vw,96px)] pb-[clamp(44px,5vw,84px)] backdrop-blur-sm"
      >
        <div
          className="mx-auto w-full max-w-[1960px]"
          style={{ paddingInline: 'clamp(20px, 4.6vw, 94px)' }}
        >
          <div className="flex justify-center">
            <Link
              to="/schedule"
              aria-label="Join at the arena — view full FROLIC 2026 schedule"
              onMouseEnter={() => setArenaHovered(true)}
              onMouseLeave={() => setArenaHovered(false)}
              onFocus={() => setArenaHovered(true)}
              onBlur={() => setArenaHovered(false)}
              className="relative z-10 inline-block max-w-full cursor-pointer text-center focus:outline-none"
            >
              <span
                className="block whitespace-nowrap font-display font-black uppercase leading-[0.88]"
                style={{
                  fontSize: 'clamp(24px, 7.6vw, 146px)',
                  letterSpacing: '-0.04em',
                  color: arenaHovered ? '#fbeee0' : '#e0341f',
                  transition: 'color 280ms ease',
                }}
              >
                JOIN@THEARENA
              </span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-helvetica text-[11px] font-medium uppercase tracking-[0.14em] text-[#fbeee0]/65 sm:text-[12px]">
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

      {/* 4. FULLSCREEN UNCROPPED POSTER LIGHTBOX MODAL */}
      {activePoster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activePoster.name} Official Poster`}
          onClick={() => setActivePoster(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92vh] w-full max-w-[920px] grid-cols-1 overflow-y-auto rounded-[4px] border border-[#fbeee0]/15 bg-[#120c0a] shadow-2xl lg:grid-cols-[minmax(0,1fr)_320px] lg:overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setActivePoster(null)}
              aria-label="Close poster preview"
              className="frolic-glass-pill absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center font-helvetica text-sm text-[#fbeee0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0341f]"
              style={{ borderRadius: '9999px', padding: 0 }}
            >
              ✕
            </button>

            {/* Full 3:4 Poster View — Zero Cropping */}
            <div className="flex items-center justify-center bg-[#080605] p-3 sm:p-5">
              <PosterThumb
                key={activePoster.basePath}
                basePath={activePoster.basePath}
                alt={`${activePoster.name} — FROLIC 2026 Poster`}
                fallbackLabel={activePoster.name}
                fit="contain"
                className="block max-h-[68vh] w-auto max-w-full rounded-[2px] lg:max-h-[84vh]"
              />
            </div>

            {/* Side Details & Navigation */}
            <div className="flex flex-col justify-between border-t border-[#fbeee0]/10 p-5 sm:p-7 lg:border-l lg:border-t-0">
              <div>
                <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                  // OFFICIAL EVENT BRIEF
                </p>
                <h3
                  className="mt-2 font-display font-black text-[#fbeee0]"
                  style={{
                    fontSize: 'clamp(26px, 2.2vw, 34px)',
                    lineHeight: 1.02,
                    letterSpacing: '-0.025em',
                  }}
                >
                  {activePoster.name}
                </h3>

                <dl className="mt-6 space-y-4 border-t border-[#fbeee0]/10 pt-5">
                  {activePoster.division && (
                    <div>
                      <dt className="font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                        DIVISION
                      </dt>
                      <dd className="mt-1 font-helvetica text-[14px] font-semibold text-[#fbeee0]">
                        {activePoster.division}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                      FORMAT
                    </dt>
                    <dd className="mt-1 font-helvetica text-[14px] font-semibold text-[#fbeee0]">
                      {activePoster.format}
                    </dd>
                  </div>
                  {activePoster.ruleNote && (
                    <div>
                      <dt className="font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                        SCORING RULE
                      </dt>
                      <dd className="mt-1 font-helvetica text-[13px] leading-relaxed text-[#fbeee0]/85">
                        {activePoster.ruleNote}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-helvetica text-[10px] uppercase tracking-[0.14em] text-[#fbeee0]/50">
                      VENUE
                    </dt>
                    <dd className="mt-1 font-helvetica text-[14px] font-semibold text-[#fbeee0]">
                      {activePoster.venue}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 flex flex-col gap-2.5">
                <Link
                  to="/schedule"
                  onClick={() => setActivePoster(null)}
                  className="inline-flex items-center justify-center rounded-[2px] bg-[#e0341f] px-5 py-3 font-helvetica text-[12px] font-semibold uppercase tracking-[0.12em] text-[#fbeee0] transition-opacity hover:opacity-90"
                >
                  View Match Schedule →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}