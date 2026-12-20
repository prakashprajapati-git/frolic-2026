import { Link, useLocation } from 'react-router-dom';

const VIDEO_BACKDROP_ROUTES = [
  '/events',
  '/schedule',
  '/leaderboard',
  '/live',
  '/feed',
  '/teams',
];

export default function Header({ onOpenMenu, menuOpen }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isLeaderboard = pathname === '/leaderboard';
  const isLive = pathname === '/live';
  const isFeed = pathname === '/feed';
  const hasVideoBackdrop = VIDEO_BACKDROP_ROUTES.includes(pathname);

  const actionButtons = (
    <>
      {!isLive && (
        <Link
          to="/live"
          className="frolic-live-cta group relative inline-flex flex-1 items-center justify-center overflow-hidden rounded-[4px] p-[1.5px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] md:flex-none"
          style={{ height: 'clamp(36px, 2.55vw, 48px)' }}
        >
          {/* Animated Orbiting Broadcast Light Border */}
          <span aria-hidden="true" className="frolic-live-beam" />

          {/* Inner Button Surface */}
          <span
            className="relative z-10 flex h-full w-full items-center justify-center gap-1.5 overflow-hidden rounded-[2.5px] bg-[#160806]/95 font-helvetica font-bold uppercase leading-none text-[#ffecd8] transition-colors duration-200 group-hover:bg-[#e0341f] group-hover:text-white sm:gap-2"
            style={{
              paddingInline: 'clamp(8px, 1.35vw, 24px)',
              fontSize: 'clamp(9.5px, 0.88vw, 15px)',
              letterSpacing: '0.06em',
            }}
          >
            {/* Subtle Diagonal Light Sheen */}
            <span aria-hidden="true" className="frolic-live-sheen" />

            {/* Dual-Ring Live Radar Dot */}
            <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e0341f] opacity-80 group-hover:bg-white"
              />
              <span
                aria-hidden="true"
                className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#e0341f] group-hover:bg-white"
              />
            </span>
            <span className="relative whitespace-nowrap">LIVE CENTER</span>
          </span>
        </Link>
      )}

      {!isFeed && (
        <Link
          to="/feed"
          className="group inline-flex flex-1 items-center justify-center gap-1.5 rounded-[3px] border border-[#f5b942]/45 border-l-[3px] border-l-[#f5b942] bg-[#181108]/78 font-helvetica font-semibold uppercase leading-none text-[#fde68a] backdrop-blur-md transition-all duration-200 hover:border-[#f5b942] hover:bg-[#f5b942]/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] sm:gap-2 md:flex-none"
          style={{
            height: 'clamp(36px, 2.55vw, 48px)',
            paddingInline: 'clamp(8px, 1.35vw, 22px)',
            fontSize: 'clamp(9.5px, 0.88vw, 15px)',
            letterSpacing: '0.05em',
          }}
        >
          <span
            aria-hidden="true"
            className="text-[10px] text-[#f5b942] transition-transform duration-200 group-hover:scale-110"
          >
            ✦
          </span>
          <span className="whitespace-nowrap">CAMPUS FEED</span>
        </Link>
      )}

      {!isLeaderboard && (
        <Link
          to="/leaderboard"
          className="group inline-flex flex-1 items-center justify-center gap-1.5 rounded-[2px] bg-[#fbeee0] font-helvetica font-bold uppercase leading-none text-[#160f0c] shadow-sm transition-all duration-200 hover:bg-white hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fbeee0] sm:gap-2 md:flex-none"
          style={{
            height: 'clamp(36px, 2.55vw, 48px)',
            paddingInline: 'clamp(8px, 1.45vw, 26px)',
            fontSize: 'clamp(9.5px, 0.88vw, 15px)',
            letterSpacing: '0.03em',
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="hidden h-3.5 w-3.5 shrink-0 text-[#e0341f] sm:block"
          >
            <path d="M5 19h4v-7H5v7zm5 0h4V5h-4v14zm5 0h4v-10h-4v10z" />
          </svg>
          <span className="whitespace-nowrap">LEADERBOARD</span>
        </Link>
      )}
    </>
  );

  return (
    <header
      className={
        isHome
          ? 'frolic-header absolute inset-x-0 top-0 z-30 text-[#ffecd8]'
          : hasVideoBackdrop
            ? 'frolic-header relative z-30 border-b border-[#fbeee0]/10 bg-[#0c0908]/60 text-[#ffecd8] backdrop-blur-md'
            : 'frolic-header relative z-30 border-b border-[#fbeee0]/10 bg-[#0c0908] text-[#ffecd8]'
      }
      style={{
        paddingLeft: 'clamp(14px, 2.3506vw, 48px)',
        paddingRight: 'clamp(14px, 2.3506vw, 48px)',
        paddingTop: 'clamp(14px, 1.8119vw, 34px)',
        paddingBottom: isHome ? '0px' : 'clamp(14px, 1.6vw, 30px)',
      }}
    >
      <style>{`
        @keyframes frolic-beam-spin {
          0% { transform: translate(-50%, -50%) rotate(0deg); }
          100% { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes frolic-live-glow {
          0%, 100% {
            box-shadow: 0 0 12px rgba(224, 52, 31, 0.42), 0 0 26px rgba(224, 52, 31, 0.16);
          }
          50% {
            box-shadow: 0 0 20px rgba(224, 52, 31, 0.72), 0 0 38px rgba(245, 185, 66, 0.30);
          }
        }
        @keyframes frolic-sheen-sweep {
          0% { transform: translateX(-160%) skewX(-22deg); opacity: 0; }
          12% { opacity: 1; }
          36% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
          100% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
        }
        .frolic-header .frolic-live-cta {
          animation: frolic-live-glow 2.6s ease-in-out infinite;
        }
        .frolic-header .frolic-live-beam {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 280%;
          aspect-ratio: 1 / 1;
          pointer-events: none;
          background: conic-gradient(
            from 0deg,
            rgba(224, 52, 31, 0.18) 0deg,
            rgba(224, 52, 31, 0.18) 215deg,
            #e0341f 275deg,
            #f5b942 315deg,
            #fff7ed 338deg,
            #e0341f 355deg,
            rgba(224, 52, 31, 0.18) 360deg
          );
          animation: frolic-beam-spin 2.8s linear infinite;
        }
        .frolic-header .frolic-live-sheen {
          position: absolute;
          inset-block: 0;
          left: 0;
          width: 42%;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(253, 230, 138, 0.24) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: frolic-sheen-sweep 4.2s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .frolic-header .frolic-live-cta,
          .frolic-header .frolic-live-beam,
          .frolic-header .frolic-live-sheen {
            animation: none;
          }
        }
      `}</style>

      {/* Main Top Row */}
      <div className="flex items-center justify-between gap-3">
        <div
          className="flex items-center"
          style={{ gap: 'clamp(16px, 3.6vw, 72px)' }}
        >
          <Link
            to="/"
            aria-label="FROLIC — home"
            className="transition-opacity hover:opacity-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            <span
              role="img"
              aria-label="FROLIC 26"
              className={`block shrink-0 ${isHome ? 'bg-[#fbeee0]' : 'bg-current'}`}
              style={{
                width: 'clamp(92px, 8.2vw, 150px)',
                height: 'clamp(34px, 3.1vw, 56px)',
                WebkitMaskImage: "url('/images/frolic-lockup.png')",
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskPosition: 'left center',
                WebkitMaskSize: 'contain',
                maskImage: "url('/images/frolic-lockup.png')",
                maskRepeat: 'no-repeat',
                maskPosition: 'left center',
                maskSize: 'contain',
              }}
            />
          </Link>

          <p
            className="hidden whitespace-nowrap font-helvetica uppercase leading-[0.8] lg:block"
            style={{
              fontSize: 'clamp(12px, 1.08vw, 22px)',
              letterSpacing: '-0.04em',
            }}
          >
            // 3 DAYS · 8 BRANCHES
          </p>
        </div>

        <div
          className="flex items-center justify-end"
          style={{ gap: 'clamp(12px, 2.8vw, 52px)' }}
        >
          {/* Desktop / Tablet Single-Row Action Buttons */}
          <div className="hidden items-center gap-2.5 md:flex lg:gap-3">
            {actionButtons}
          </div>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className="inline-flex items-center justify-center p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="h-[clamp(22px,1.5671vw,32px)] w-[clamp(22px,1.5671vw,32px)]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="square"
                strokeLinejoin="round"
              >
                <path d="M0 16.5156H32" />
                <path d="M0 25.5156H14" />
              </g>
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dedicated Action Dock (All 3 Distinct Buttons Always Visible At Top) */}
      <nav
        aria-label="Quick Arena Navigation"
        className="mt-3 flex items-center gap-2 md:hidden"
      >
        {actionButtons}
      </nav>
    </header>
  );
}