import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DEFAULT_ANNOUNCEMENTS, subscribeLive } from '../lib/frolicDb';

gsap.registerPlugin(ScrollTrigger);

const HERO_VIDEO_SOURCES = [
  '/assets/media/torch-handoff-loop.mp4',
  '/assets/media/torch-handoff-loop.webm',
];

const FEED_FILTERS = [
  { id: 'ALL', label: 'All Updates' },
  { id: 'PINNED', label: '★ Pinned' },
  { id: 'UPDATES', label: 'Match Recaps & Notices' },
];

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

export default function CampusFeed() {
  const pageRef = useRef(null);
  const videoRef = useRef(null);
  const [videoIdx, setVideoIdx] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  const [announcements, setAnnouncements] = useState(DEFAULT_ANNOUNCEMENTS);
  const [filter, setFilter] = useState('ALL');
  const [bannerHovered, setBannerHovered] = useState(false);

  const activeVideoSrc = HERO_VIDEO_SOURCES[videoIdx];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeLive((data) => {
      setAnnouncements(
        Array.isArray(data.announcements)
          ? data.announcements
          : DEFAULT_ANNOUNCEMENTS,
      );
    });
    return () => unsubscribe();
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
      gsap.from('.feed-hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const pinnedItems = useMemo(
    () => announcements.filter((item) => item.pinned),
    [announcements],
  );

  const regularItems = useMemo(
    () => announcements.filter((item) => !item.pinned),
    [announcements],
  );

  const visiblePinned = filter === 'UPDATES' ? [] : pinnedItems;
  const visibleRegular = filter === 'PINNED' ? [] : regularItems;
  const totalVisible = visiblePinned.length + visibleRegular.length;

  return (
    <div ref={pageRef} className="relative min-h-screen text-[#fbeee0]">
      {/* FIXED TORCH-PASSING VIDEO BACKDROP */}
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
            className="h-full w-full scale-[1.03] object-cover object-center opacity-85"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(12, 9, 8, 0.64) 0%, rgba(12, 9, 8, 0.44) 42%, rgba(12, 9, 8, 0.58) 78%, rgba(12, 9, 8, 0.88) 100%)',
          }}
        />
      </div>

      {/* FOREGROUND CONTENT */}
      <div
        className="relative z-10 mx-auto w-full max-w-[1440px]"
        style={{
          paddingInline: 'clamp(20px, 4.6vw, 94px)',
          paddingTop: 'clamp(92px, 8vw, 144px)',
        }}
      >
        {/* 1. HERO HEADER */}
        <header style={{ paddingBottom: 'clamp(36px, 4vw, 64px)' }}>
          <div className="feed-hero-reveal flex flex-wrap items-center justify-between gap-4">
            <p
              className="font-helvetica font-medium uppercase text-[#f5b942]"
              style={{
                fontSize: 'clamp(11px, 0.82vw, 15px)',
                letterSpacing: '0.14em',
              }}
            >
              //OFFICIAL WIRE · RVSCET JAMSHEDPUR
            </p>

            <div className="inline-flex items-center gap-2.5 rounded-[2px] border border-[#f5b942]/35 bg-[#0c0908]/84 px-3.5 py-2 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-2 w-2 animate-pulse rounded-full bg-[#f5b942]"
              />
              <span className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.14em] text-[#fde68a]">
                CAMPUS DESK · {announcements.length}{' '}
                {announcements.length === 1 ? 'DISPATCH' : 'DISPATCHES'}
              </span>
            </div>
          </div>

          <h1
            className="feed-hero-reveal relative font-display font-black text-[#fbeee0]"
            style={{
              fontSize: 'clamp(52px, 10.6vw, 190px)',
              lineHeight: 1.02,
              letterSpacing: '-0.055em',
              marginTop: 'clamp(30px, 3vw, 52px)',
              textShadow: '0 14px 48px rgba(0, 0, 0, 0.6)',
            }}
          >
            Campus Feed
          </h1>

          <p
            className="feed-hero-reveal font-helvetica uppercase text-[#fbeee0]/65"
            style={{
              fontSize: 'clamp(10px, 0.78vw, 13.5px)',
              letterSpacing: '0.14em',
              marginTop: 'clamp(20px, 2vw, 32px)',
            }}
          >
            MATCH RECAPS · OFFICIAL NOTICES · GROUND CALLS · FEST ANNOUNCEMENTS
          </p>

          <p
            className="feed-hero-reveal max-w-[840px] font-helvetica font-normal text-[#fbeee0]"
            style={{
              fontSize: 'clamp(18px, 2vw, 34px)',
              lineHeight: 1.3,
              letterSpacing: '-0.015em',
              marginTop: 'clamp(20px, 2vw, 34px)',
            }}
          >
            Every matchday headline, winning summary, and Sports Committee dispatch — published live from the grounds of RVSCET.
          </p>
        </header>

        {/* Double Hairline Divider */}
        <div
          aria-hidden="true"
          className="h-[14px] w-full border-y border-[#fbeee0]/15"
        />

        {/* 2. FILTER BAR & STREAM */}
        <section
          aria-label="Official Campus Dispatches"
          className="py-[clamp(36px,4.2vw,68px)]"
        >
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter campus feed posts"
              className="flex flex-wrap gap-2"
            >
              {FEED_FILTERS.map((tab) => {
                const count =
                  tab.id === 'ALL'
                    ? announcements.length
                    : tab.id === 'PINNED'
                      ? pinnedItems.length
                      : regularItems.length;
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    data-active={isActive ? 'true' : 'false'}
                    data-variant={
                      tab.id === 'PINNED' && isActive ? 'gold-soft' : 'default'
                    }
                    onClick={() => setFilter(tab.id)}
                    className="frolic-glass-pill inline-flex items-center gap-2 font-helvetica text-[10px] font-semibold uppercase tracking-[0.12em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942]"
                  >
                    <span>{tab.label}</span>
                    <span className="rounded-[2px] bg-[#0c0908]/55 px-1.5 py-0.5 text-[9px] text-[#fbeee0]/85">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <Link
              to="/live"
              className="inline-flex items-center gap-2 rounded-[3px] border border-[#e0341f]/55 bg-[#e0341f]/15 px-3.5 py-2 font-helvetica text-[10px] font-bold uppercase tracking-[0.14em] text-[#fbeee0] transition-colors hover:bg-[#e0341f]"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#fbeee0]" />
              Open Live Scorecards →
            </Link>
          </div>

          {totalVisible === 0 ? (
            <div className="rounded-[4px] border border-[#fbeee0]/15 bg-[#0c0908]/82 p-10 text-center backdrop-blur-md">
              <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f5b942]">
                //CAMPUS WIRE
              </p>
              <h2 className="mt-3 font-display text-[28px] font-black uppercase text-[#fbeee0]">
                No Posts In This Filter Yet
              </h2>
              <p className="mt-2 font-helvetica text-[14px] text-[#fbeee0]/70">
                Switch back to All Updates to browse all official dispatches.
              </p>
              <button
                type="button"
                data-active="true"
                onClick={() => setFilter('ALL')}
                className="frolic-glass-pill mt-5 font-helvetica text-[11px] font-semibold uppercase tracking-[0.12em]"
              >
                Show All Updates ({announcements.length})
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* PINNED SPOTLIGHT */}
              {visiblePinned.length > 0 && (
                <div className="space-y-4">
                  <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e0341f]">
                    //PINNED BULLETINS ({visiblePinned.length})
                  </p>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {visiblePinned.map((item) => (
                      <article
                        key={item.id}
                        className="relative overflow-hidden rounded-[4px] border border-[#e0341f]/45 bg-[#160b09]/92 p-5 backdrop-blur-md sm:p-6"
                        style={{ boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)' }}
                      >
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#e0341f] via-[#f5b942] to-[#e0341f]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-[2px] bg-[#e0341f] px-2.5 py-0.5 font-helvetica text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#fbeee0]">
                            ★ PINNED
                          </span>
                          <span className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.1em] text-[#fde68a]/85">
                            {formatFeedTimestamp(item)}
                          </span>
                        </div>

                        <h2
                          className="mt-3.5 font-display font-black text-[#fbeee0]"
                          style={{
                            fontSize: 'clamp(20px, 1.8vw, 26px)',
                            lineHeight: 1.2,
                            letterSpacing: '-0.02em',
                          }}
                        >
                          {item.title}
                        </h2>

                        <p className="mt-2.5 font-helvetica text-[14px] leading-[1.68] text-[#fbeee0]/82 sm:text-[15px]">
                          {item.body}
                        </p>

                        {item.venue && (
                          <div className="mt-4 flex items-center gap-2 border-t border-[#fbeee0]/10 pt-3">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e0341f]"
                            />
                            <p className="font-helvetica text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#e0341f]">
                              {item.venue}
                            </p>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* LATEST WIRE UPDATES */}
              {visibleRegular.length > 0 && (
                <div className="space-y-4">
                  <p className="font-helvetica text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f5b942]">
                    //LATEST MATCH RECAPS &amp; DISPATCHES ({visibleRegular.length})
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {visibleRegular.map((item) => (
                      <article
                        key={item.id}
                        className="flex flex-col justify-between rounded-[4px] border border-[#fbeee0]/15 border-l-[3px] border-l-[#f5b942]/80 bg-[#0c0908]/86 p-5 backdrop-blur-md transition-colors duration-200 hover:border-[#fbeee0]/28 sm:p-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-[2px] border border-[#f5b942]/35 bg-[#f5b942]/12 px-2 py-0.5 font-helvetica text-[9.5px] font-semibold uppercase tracking-[0.13em] text-[#fde68a]">
                              UPDATE
                            </span>
                            <span className="font-helvetica text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#fbeee0]/55">
                              {formatFeedTimestamp(item)}
                            </span>
                          </div>

                          <h3
                            className="mt-3 font-helvetica font-bold text-[#fbeee0]"
                            style={{
                              fontSize: 'clamp(16px, 1.35vw, 19px)',
                              lineHeight: 1.32,
                              letterSpacing: '-0.01em',
                            }}
                          >
                            {item.title}
                          </h3>

                          <p className="mt-2 font-helvetica text-[13.5px] leading-[1.64] text-[#fbeee0]/76 sm:text-[14px]">
                            {item.body}
                          </p>
                        </div>

                        {item.venue && (
                          <div className="mt-4 flex items-center gap-2 border-t border-[#fbeee0]/10 pt-3">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f5b942]"
                            />
                            <p className="font-helvetica text-[10px] font-semibold uppercase tracking-[0.13em] text-[#fde68a]/85">
                              {item.venue}
                            </p>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* 3. CLIMAX FOOTER LINK */}
      <section
        aria-label="Jump to Live Center"
        className="relative z-10 border-t border-[#fbeee0]/15 bg-[#0c0908]/45 pt-[clamp(48px,5.8vw,96px)] pb-[clamp(44px,5vw,84px)] backdrop-blur-sm"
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
                  color: bannerHovered ? '#fbeee0' : '#f5b942',
                  transition: 'color 280ms ease',
                }}
              >
                LIVE@THEARENA
              </span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-helvetica text-[11px] font-medium uppercase tracking-[0.14em] text-[#fbeee0]/65 sm:text-[12px]">
            <Link to="/live" className="transition-colors hover:text-[#fbeee0]">
              Live Center →
            </Link>
            <span aria-hidden="true" className="text-[#f5b942]/60">
              ✦
            </span>
            <Link
              to="/leaderboard"
              className="transition-colors hover:text-[#fbeee0]"
            >
              Championship Leaderboard →
            </Link>
            <span aria-hidden="true" className="text-[#f5b942]/60">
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