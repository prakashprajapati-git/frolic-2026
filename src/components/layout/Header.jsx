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

  const renderActionButtons = () => (
    <>
      {!isLive && (
        <Link to="/live" className="frolic-live-cta">
          <span aria-hidden="true" className="frolic-live-beam" />
          <span className="frolic-live-inner">
            <span aria-hidden="true" className="frolic-live-sheen" />
            <span className="frolic-live-dot-wrap" aria-hidden="true">
              <span className="frolic-live-dot-ping" />
              <span className="frolic-live-dot-core" />
            </span>
            <span className="frolic-btn-label">LIVE CENTER</span>
          </span>
        </Link>
      )}

      {!isFeed && (
        <Link to="/feed" className="frolic-feed-cta">
          <span aria-hidden="true" className="frolic-feed-star">
            ✦
          </span>
          <span className="frolic-btn-label">CAMPUS FEED</span>
        </Link>
      )}

      {!isLeaderboard && (
        <Link to="/leaderboard" className="frolic-lb-cta">
          <svg
            viewBox="0 0 24 24"
            fill="#e0341f"
            aria-hidden="true"
            className="frolic-lb-icon"
          >
            <path d="M5 19h4v-7H5v7zm5 0h4V5h-4v14zm5 0h4v-10h-4v10z" />
          </svg>
          <span className="frolic-btn-label">LEADERBOARD</span>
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
            box-shadow: 0 0 12px rgba(224, 52, 31, 0.45), 0 0 26px rgba(224, 52, 31, 0.18);
          }
          50% {
            box-shadow: 0 0 22px rgba(224, 52, 31, 0.78), 0 0 40px rgba(245, 185, 66, 0.34);
          }
        }
        @keyframes frolic-sheen-sweep {
          0% { transform: translateX(-160%) skewX(-22deg); opacity: 0; }
          12% { opacity: 1; }
          36% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
          100% { transform: translateX(260%) skewX(-22deg); opacity: 0; }
        }
        @keyframes frolic-dot-ping {
          0% { transform: scale(1); opacity: 0.85; }
          75%, 100% { transform: scale(2.4); opacity: 0; }
        }

        /* Explicit responsive layout — immune to spirit.css overrides */
        .frolic-header .frolic-hdr-tagline {
          display: none;
        }
        .frolic-header .frolic-hdr-desktop-actions {
          display: none;
        }
        .frolic-header .frolic-hdr-mobile-actions {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 12px;
          width: 100%;
        }

        @media (min-width: 768px) {
          .frolic-header .frolic-hdr-desktop-actions {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .frolic-header .frolic-hdr-mobile-actions {
            display: none !important;
          }
        }
        @media (min-width: 1280px) {
          .frolic-header .frolic-hdr-tagline {
            display: block;
          }
        }

        .frolic-header .frolic-btn-label {
          position: relative;
          white-space: nowrap;
          line-height: 1;
        }

        /* 1. LIVE CENTER — Orbiting Crimson & Gold Broadcast Light Border */
        .frolic-header a.frolic-live-cta {
          position: relative;
          display: inline-flex;
          flex: 1 1 0%;
          align-items: center;
          justify-content: center;
          height: clamp(36px, 2.55vw, 48px);
          padding: 1.5px;
          border-radius: 4px;
          overflow: hidden;
          text-decoration: none;
          animation: frolic-live-glow 2.6s ease-in-out infinite;
        }
        .frolic-header .frolic-live-beam {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 300%;
          aspect-ratio: 1 / 1;
          pointer-events: none;
          background: conic-gradient(
            from 0deg,
            rgba(224, 52, 31, 0.2) 0deg,
            rgba(224, 52, 31, 0.2) 210deg,
            #e0341f 270deg,
            #f5b942 315deg,
            #fff7ed 338deg,
            #e0341f 355deg,
            rgba(224, 52, 31, 0.2) 360deg
          );
          animation: frolic-beam-spin 2.6s linear infinite;
        }
        .frolic-header .frolic-live-inner {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          width: 100%;
          height: 100%;
          padding: 0 clamp(6px, 1.3vw, 22px);
          border-radius: 2.5px;
          overflow: hidden;
          background-color: rgba(22, 8, 6, 0.94);
          color: #ffecd8 !important;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: clamp(9.5px, 0.85vw, 14.5px);
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          transition: background-color 200ms ease, color 200ms ease;
        }
        .frolic-header .frolic-live-inner .frolic-btn-label {
          color: #ffecd8 !important;
        }
        .frolic-header a.frolic-live-cta:hover .frolic-live-inner {
          background-color: #e0341f;
        }
        .frolic-header a.frolic-live-cta:hover .frolic-btn-label {
          color: #ffffff !important;
        }
        .frolic-header .frolic-live-sheen {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 42%;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(253, 230, 138, 0.26) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: frolic-sheen-sweep 4s ease-in-out infinite;
        }
        .frolic-header .frolic-live-dot-wrap {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 8px;
          height: 8px;
          flex-shrink: 0;
        }
        .frolic-header .frolic-live-dot-ping {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          background-color: #e0341f;
          animation: frolic-dot-ping 1.4s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .frolic-header .frolic-live-dot-core {
          position: relative;
          width: 6px;
          height: 6px;
          border-radius: 9999px;
          background-color: #e0341f;
          transition: background-color 200ms ease;
        }
        .frolic-header a.frolic-live-cta:hover .frolic-live-dot-ping,
        .frolic-header a.frolic-live-cta:hover .frolic-live-dot-core {
          background-color: #ffffff;
        }

        /* 2. CAMPUS FEED — Amber-Gold Editorial Glass Button */
        .frolic-header a.frolic-feed-cta {
          display: inline-flex;
          flex: 1 1 0%;
          align-items: center;
          justify-content: center;
          gap: 5px;
          height: clamp(36px, 2.55vw, 48px);
          padding: 0 clamp(6px, 1.3vw, 22px);
          border-radius: 3px;
          border: 1px solid rgba(245, 185, 66, 0.48);
          border-left: 3px solid #f5b942;
          background-color: rgba(24, 17, 8, 0.84);
          backdrop-filter: blur(10px);
          color: #fde68a !important;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: clamp(9.5px, 0.85vw, 14.5px);
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          text-decoration: none;
          transition: background-color 200ms ease, border-color 200ms ease, color 200ms ease;
        }
        .frolic-header a.frolic-feed-cta .frolic-btn-label {
          color: #fde68a !important;
        }
        .frolic-header a.frolic-feed-cta:hover {
          background-color: rgba(245, 185, 66, 0.22);
          border-color: #f5b942;
        }
        .frolic-header a.frolic-feed-cta:hover .frolic-btn-label {
          color: #ffffff !important;
        }
        .frolic-header .frolic-feed-star {
          font-size: 10px;
          color: #f5b942;
          flex-shrink: 0;
        }

        /* 3. LEADERBOARD — High-Contrast Ivory & Charcoal Button */
        .frolic-header a.frolic-lb-cta {
          display: inline-flex;
          flex: 1 1 0%;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: clamp(36px, 2.55vw, 48px);
          padding: 0 clamp(6px, 1.4vw, 24px);
          border-radius: 3px;
          border: 1px solid rgba(251, 238, 224, 0.95);
          background-color: #fbeee0 !important;
          color: #140c09 !important;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: clamp(9.5px, 0.85vw, 14.5px);
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          text-decoration: none;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
          transition: background-color 200ms ease, color 200ms ease, transform 150ms ease;
        }
        .frolic-header a.frolic-lb-cta .frolic-btn-label {
          color: #140c09 !important;
        }
        .frolic-header a.frolic-lb-cta:hover {
          background-color: #ffffff !important;
          transform: translateY(-1px);
        }
        .frolic-header a.frolic-lb-cta:hover .frolic-btn-label {
          color: #000000 !important;
        }
        .frolic-header .frolic-lb-icon {
          width: 14px;
          height: 14px;
          flex-shrink: 0;
          display: none;
        }

        @media (min-width: 768px) {
          .frolic-header a.frolic-live-cta,
          .frolic-header a.frolic-feed-cta,
          .frolic-header a.frolic-lb-cta {
            flex: 0 0 auto;
          }
          .frolic-header .frolic-lb-icon {
            display: block;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .frolic-header a.frolic-live-cta,
          .frolic-header .frolic-live-beam,
          .frolic-header .frolic-live-sheen,
          .frolic-header .frolic-live-dot-ping {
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
            className="frolic-hdr-tagline whitespace-nowrap font-helvetica uppercase leading-[0.8]"
            style={{
              fontSize: 'clamp(12px, 1.05vw, 20px)',
              letterSpacing: '-0.04em',
            }}
          >
            // 3 DAYS · 8 BRANCHES
          </p>
        </div>

        <div
          className="flex items-center justify-end"
          style={{ gap: 'clamp(12px, 2.8vw, 48px)' }}
        >
          {/* Desktop / Tablet Action Buttons (Hidden on Mobile) */}
          <div className="frolic-hdr-desktop-actions">{renderActionButtons()}</div>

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

      {/* Mobile Action Dock (Hidden on Desktop >= 768px) */}
      <nav aria-label="Quick Arena Navigation" className="frolic-hdr-mobile-actions">
        {renderActionButtons()}
      </nav>
    </header>
  );
}